// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "RevenuecatPurchasesCapacitorUi",
    platforms: [.iOS(.v15)],
    products: [
        .library(
            name: "RevenuecatPurchasesCapacitorUi",
            targets: ["RevenuecatPurchasesCapacitorUi"])
    ],
    dependencies: [
        .package(url: "https://github.com/ionic-team/capacitor-swift-pm.git", "8.0.0"..<"10.0.0"),
         .package(url: "https://github.com/RevenueCat/purchases-hybrid-common.git", exact: "21.10.0")
    ],
    targets: [
        .target(
            name: "RevenuecatPurchasesCapacitorUi",
            dependencies: [
                .product(name: "Capacitor", package: "capacitor-swift-pm"),
                .product(name: "PurchasesHybridCommonUI", package: "purchases-hybrid-common")
            ],
            path: "ios/Sources/RevenuecatPurchasesCapacitorUI")
    ]
)

// Only Capacitor 8's prebuilt framework needs Cordova. Capacitor 9's `cap sync` replaces the remote
// capacitor-swift-pm dependency with a path to the app's own Capacitor, which builds without it.
let dependsOnPrebuiltCapacitor = package.dependencies.contains { dependency in
    if case .sourceControl(_, let location, _) = dependency.kind {
        return location.contains("capacitor-swift-pm")
    }
    return false
}
if dependsOnPrebuiltCapacitor {
    package.targets.first { $0.name == "RevenuecatPurchasesCapacitorUi" }?
        .dependencies.append(.product(name: "Cordova", package: "capacitor-swift-pm"))
}
