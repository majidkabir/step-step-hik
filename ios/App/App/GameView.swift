import SwiftUI
import WebKit
import Capacitor

struct GameView: UIViewControllerRepresentable {
    func makeUIViewController(context: Context) -> GameViewController { GameViewController() }
    func updateUIViewController(_ controller: GameViewController, context: Context) {}
}

class GameViewController: CAPBridgeViewController {
    override func webViewConfiguration(for instanceConfiguration: InstanceConfiguration) -> WKWebViewConfiguration {
        let configuration = super.webViewConfiguration(for: instanceConfiguration)
        // Touch and hold is the whole game, so iOS must not answer it with a magnifying glass.
        configuration.preferences.isTextInteractionEnabled = false
        configuration.allowsAirPlayForMediaPlayback = false
        return configuration
    }

    override func capacitorDidLoad() {
        // The page's sound has its own audio session. "ambient" means: quiet when the silent switch is on,
        // and other people's music and podcasts keep playing.
        let ambient = WKUserScript(
            source: "if (navigator.audioSession) navigator.audioSession.type = 'ambient';",
            injectionTime: .atDocumentStart,
            forMainFrameOnly: true
        )
        webView?.configuration.userContentController.addUserScript(ambient)
    }
}
