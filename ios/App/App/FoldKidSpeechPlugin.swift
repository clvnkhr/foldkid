import AVFoundation
import Capacitor
import UIKit

@objc(FoldKidSpeechPlugin)
final class FoldKidSpeechPlugin: CAPPlugin, CAPBridgedPlugin, AVSpeechSynthesizerDelegate {
    let identifier = "FoldKidSpeechPlugin"
    let jsName = "FoldKidSpeech"
    let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "speak", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "cancel", returnType: CAPPluginReturnPromise),
    ]

    private enum Status: String {
        case started
        case unavailable
        case cancelled
    }

    private struct Speech {
        let utterance: AVSpeechUtterance
        var call: CAPPluginCall?
    }

    private lazy var synthesizer: AVSpeechSynthesizer = {
        let synthesizer = AVSpeechSynthesizer()
        synthesizer.delegate = self
        return synthesizer
    }()
    private var speech: Speech?
    private var startTimeout: DispatchWorkItem?
    private var releaseSession: DispatchWorkItem?
    private var usingPlaybackSession = false
    private var backgroundObserver: NSObjectProtocol?
    private var lastVoice: (locale: String, voice: AVSpeechSynthesisVoice)?

    override func load() {
        backgroundObserver = NotificationCenter.default.addObserver(
            forName: UIApplication.didEnterBackgroundNotification, object: nil, queue: .main
        ) { [weak self] _ in
            self?.stopSpeech(.cancelled)
            self?.endPlaybackSession()
        }
    }

    deinit {
        if let backgroundObserver { NotificationCenter.default.removeObserver(backgroundObserver) }
        startTimeout?.cancel()
        releaseSession?.cancel()
    }

    @objc func speak(_ call: CAPPluginCall) {
        let text = call.getString("text", "")
        guard !text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty else {
            call.resolve(["status": Status.unavailable.rawValue])
            return
        }
        let language = call.getString("lang", "en")
        let rate = call.getDouble("rate", 0.85)
        let pitch = call.getDouble("pitch", 1.1)
        DispatchQueue.main.async {
            self.startSpeech(call: call, text: text, language: language, rate: rate, pitch: pitch)
        }
    }

    @objc func cancel(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            self.stopSpeech(.cancelled)
            self.endPlaybackSessionWhenIdle()
            call.resolve()
        }
    }

    private static let defaultLocale = [
        "en": "en-US", "zh": "zh-CN", "fr": "fr-FR", "de": "de-DE",
        "fa": "fa-IR", "ms": "ms-MY", "ja": "ja-JP",
    ]

    private func startSpeech(call: CAPPluginCall, text: String, language: String, rate: Double, pitch: Double) {
        stopSpeech(.cancelled)
        let locale = Self.defaultLocale[language.lowercased()] ?? language
        let requestedVoice = lastVoice?.locale == locale ? lastVoice?.voice : AVSpeechSynthesisVoice(language: locale)
        guard let voice = requestedVoice else {
            call.resolve(["status": Status.unavailable.rawValue])
            endPlaybackSessionWhenIdle()
            return
        }
        lastVoice = (locale, voice)
        preparePlaybackSession()
        let utterance = AVSpeechUtterance(string: text)
        utterance.voice = voice
        let rateMultiplier = Float(rate.isFinite ? rate : 0.85)
        let normalRate = AVSpeechUtteranceDefaultSpeechRate
        let speechRate = rateMultiplier < 1
            ? rateMultiplier * normalRate
            : normalRate + (rateMultiplier - 1) * (AVSpeechUtteranceMaximumSpeechRate - normalRate)
        utterance.rate = min(AVSpeechUtteranceMaximumSpeechRate, max(AVSpeechUtteranceMinimumSpeechRate, speechRate))
        utterance.pitchMultiplier = Float(min(2, max(0.5, pitch.isFinite ? pitch : 1.1)))
        speech = Speech(utterance: utterance, call: call)

        let timeout = DispatchWorkItem { [weak self] in
            guard let self, self.speech?.utterance === utterance, self.speech?.call != nil else { return }
            self.stopSpeech(.unavailable)
            self.endPlaybackSessionWhenIdle()
        }
        startTimeout = timeout
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.2, execute: timeout)
        synthesizer.speak(utterance)
    }

    private func preparePlaybackSession() {
        releaseSession?.cancel()
        releaseSession = nil
        guard !usingPlaybackSession else { return }
        let session = AVAudioSession.sharedInstance()
        do {
            try session.setCategory(.playback, mode: .default, options: [.mixWithOthers])
            try session.setActive(true)
            usingPlaybackSession = true
            synthesizer.usesApplicationAudioSession = true
        } catch {
            // If an interruption prevents activating the app session, let the
            // system manage speech with a separate audio session.
            synthesizer.usesApplicationAudioSession = false
        }
    }

    private func endPlaybackSessionWhenIdle() {
        guard usingPlaybackSession else { return }
        releaseSession?.cancel()
        let release = DispatchWorkItem { [weak self] in
            guard let self, self.speech == nil else { return }
            self.endPlaybackSession()
        }
        releaseSession = release
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.4, execute: release)
    }

    private func endPlaybackSession() {
        releaseSession?.cancel()
        releaseSession = nil
        guard usingPlaybackSession else { return }
        usingPlaybackSession = false
        try? AVAudioSession.sharedInstance().setActive(false, options: [.notifyOthersOnDeactivation])
    }

    private func resolveStart(_ status: Status) {
        startTimeout?.cancel()
        startTimeout = nil
        let call = speech?.call
        speech?.call = nil
        call?.resolve(["status": status.rawValue])
    }

    private func stopSpeech(_ status: Status) {
        guard speech != nil else { return }
        resolveStart(status)
        speech = nil
        synthesizer.stopSpeaking(at: .immediate)
    }

    func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, didStart utterance: AVSpeechUtterance) {
        DispatchQueue.main.async { [weak self] in
            guard let self, self.speech?.utterance === utterance else { return }
            self.resolveStart(.started)
        }
    }

    func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, didFinish utterance: AVSpeechUtterance) {
        finish(utterance, status: .started)
    }

    func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, didCancel utterance: AVSpeechUtterance) {
        // Intentional cancellations were already settled and removed.
        finish(utterance, status: .unavailable)
    }

    private func finish(_ utterance: AVSpeechUtterance, status: Status) {
        DispatchQueue.main.async { [weak self] in
            guard let self, self.speech?.utterance === utterance else { return }
            self.resolveStart(status)
            self.speech = nil
            self.endPlaybackSessionWhenIdle()
        }
    }
}
