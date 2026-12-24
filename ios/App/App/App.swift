import SwiftUI

@main
struct HikApp: App {
    @UIApplicationDelegateAdaptor(AppDelegate.self) var appDelegate

    var body: some Scene {
        WindowGroup {
            ZStack {
                Color("Paper")
                GameView()
            }
            .ignoresSafeArea()
            .statusBarHidden(true)
            // A thumb held low on the screen is a held hiccup, not a swipe home. Two swipes still leave the game.
            .defersSystemGestures(on: .bottom)
        }
    }
}
