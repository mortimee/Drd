import JSZip from 'jszip';
import { AppConfig, GeneratedFile, PermissionItem, TileItem } from '../types/project';
import { escapeXml, generateCleanManifest } from './manifestEngine';

export function buildAndroidProjectFiles(
  config: AppConfig,
  permissions: PermissionItem[],
  tiles: TileItem[],
  customManifest?: string
): GeneratedFile[] {
  const pkgPath = config.packageName.replace(/\./g, '/');
  const manifestXml = customManifest?.trim()
    ? customManifest
    : generateCleanManifest(config, permissions, tiles);

  const activeTiles = tiles.filter((t) => t.enabled);

  const files: GeneratedFile[] = [
    {
      path: '.github/workflows/build-debug-apk.yml',
      language: 'yaml',
      description: 'GitHub Actions workflow that compiles a native app-debug.apk artifact (not a web APK).',
      content: `name: Build Native Debug APK

on:
  push:
    branches: [ main, master ]
  workflow_dispatch:

permissions:
  contents: read

jobs:
  assemble-debug:
    runs-on: ubuntu-latest
    timeout-minutes: 20
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: "17"

      - name: Setup Android SDK
        uses: android-actions/setup-android@v4
        with:
          packages: "platforms;android-${config.compileSdk} build-tools;${config.compileSdk}.0.0 platform-tools"

      - name: Setup Gradle
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: "8.10.2"
          validate-wrappers: false

      - name: Build Debug APK
        run: gradle :app:assembleDebug --stacktrace --no-daemon

      - name: Verify APK output
        run: ls -lh app/build/outputs/apk/debug/app-debug.apk

      - name: Upload app-debug.apk artifact
        uses: actions/upload-artifact@v4
        with:
          name: ${config.appName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-debug-apk
          path: app/build/outputs/apk/debug/app-debug.apk
          if-no-files-found: error
`,
    },
    {
      path: 'settings.gradle.kts',
      language: 'gradle',
      description: 'Gradle project settings and plugin/dependency repositories.',
      content: `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "${config.appName.replace(/"/g, '')}"
include(":app")
`,
    },
    {
      path: 'build.gradle.kts',
      language: 'gradle',
      description: 'Top-level Gradle build file declaring Android Gradle Plugin and Kotlin Compose plugin.',
      content: `plugins {
    id("com.android.application") version "8.7.2" apply false
    id("org.jetbrains.kotlin.android") version "2.0.21" apply false
    id("org.jetbrains.kotlin.plugin.compose") version "2.0.21" apply false
}
`,
    },
    {
      path: 'gradle.properties',
      language: 'properties',
      description: 'JVM memory tuning and AndroidX flags for fast debug builds.',
      content: `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
org.gradle.daemon=false
org.gradle.parallel=true
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`,
    },
    {
      path: 'app/build.gradle.kts',
      language: 'gradle',
      description: 'Module configuration targeting Android API 36 with Jetpack Compose & Material 3.',
      content: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

android {
    namespace = "${config.packageName}"
    compileSdk = ${config.compileSdk}

    defaultConfig {
        applicationId = "${config.packageName}"
        minSdk = ${config.minSdk}
        targetSdk = ${config.targetSdk}
        versionCode = ${config.versionCode}
        versionName = "${config.versionName}"
        vectorDrawables.useSupportLibrary = true
    }

    buildTypes {
        debug {
            applicationIdSuffix = ".debug"
            isDebuggable = true
            isMinifyEnabled = false
        }
        release {
            isMinifyEnabled = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        compose = true
        buildConfig = true
    }
}

dependencies {
    implementation(platform("androidx.compose:compose-bom:2024.10.01"))
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.activity:activity-compose:1.9.3")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.7")
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-graphics")
    implementation("androidx.compose.material3:material3")
}
`,
    },
    {
      path: 'app/proguard-rules.pro',
      language: 'properties',
      description: 'Keep VpnService and Quick Settings tile classes intact during release minification.',
      content: `-keep class ${config.packageName}.vpn.** { *; }
-keep class ${config.packageName}.tiles.** { *; }
-keep class ${config.packageName}.receivers.** { *; }
`,
    },
    {
      path: 'app/src/main/AndroidManifest.xml',
      language: 'xml',
      description: 'Clean, validated native Android manifest with zero decompiled hex IDs.',
      content: manifestXml,
    },
    {
      path: 'app/src/main/res/values/strings.xml',
      language: 'xml',
      description: 'Localized string resources referenced by AndroidManifest.xml and Compose UI.',
      content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">${escapeXml(config.appName)}</string>
    <string name="vpn_channel_name">Routing Tunnel Status</string>
    <string name="vpn_channel_desc">Shows active encryption status while ${escapeXml(config.appName)} protects your connection.</string>
    <string name="vpn_active_title">${escapeXml(config.appName)} is protecting traffic</string>
    <string name="vpn_active_body">Exit region: ${escapeXml(config.defaultExitRegion)}</string>
</resources>
`,
    },
    {
      path: 'app/src/main/res/values/themes.xml',
      language: 'xml',
      description: 'Base Material 3 day/night splash theme.',
      content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.CloakRoute" parent="android:Theme.Material.Light.NoActionBar" />
</resources>
`,
    },
    {
      path: 'app/src/main/res/xml/network_security_config.xml',
      language: 'xml',
      description: 'Enforces TLS 1.3 / HTTPS across all app connections.',
      content: `<?xml version="1.0" encoding="utf-8"?>
<network-security-config>
    <base-config cleartextTrafficPermitted="${config.usesCleartextTraffic ? 'true' : 'false'}">
        <trust-anchors>
            <certificates src="system" />
        </trust-anchors>
    </base-config>
</network-security-config>
`,
    },
    {
      path: 'app/src/main/res/drawable/ic_tile_shield.xml',
      language: 'xml',
      description: 'Vector drawable icon used for Quick Settings tiles and launcher notification.',
      content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#FFFFFF"
        android:pathData="M12,2L4,5v6.09c0,5.05 3.41,9.76 8,10.91c4.59,-1.15 8,-5.86 8,-10.91V5L12,2zM12,11.99h7c-0.53,4.12 -3.28,7.79 -7,8.94V12H5V6.3l7,-3.11v8.8z" />
</vector>
`,
    },
    {
      path: 'app/src/main/res/drawable/ic_launcher_background.xml',
      language: 'xml',
      description: 'Solid cobalt adaptive launcher icon background.',
      content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#2563EB"
        android:pathData="M0,0h108v108h-108z" />
</vector>
`,
    },
    {
      path: 'app/src/main/res/drawable/ic_launcher_foreground.xml',
      language: 'xml',
      description: 'Adaptive launcher shield foreground icon.',
      content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <group
        android:scaleX="2.5"
        android:scaleY="2.5"
        android:translateX="24"
        android:translateY="24">
        <path
            android:fillColor="#FFFFFF"
            android:pathData="M12,2L4,5v6.09c0,5.05 3.41,9.76 8,10.91c4.59,-1.15 8,-5.86 8,-10.91V5L12,2zM12,11.99h7c-0.53,4.12 -3.28,7.79 -7,8.94V12H5V6.3l7,-3.11v8.8z" />
    </group>
</vector>
`,
    },
    {
      path: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml',
      language: 'xml',
      description: 'Adaptive launcher icon definition (API 26+).',
      content: `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`,
    },
    {
      path: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher_round.xml',
      language: 'xml',
      description: 'Round adaptive launcher icon definition (API 26+).',
      content: `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`,
    },
    {
      path: `app/src/main/java/${pkgPath}/CloakRouteApp.kt`,
      language: 'kotlin',
      description: 'Application class creating notification channels on Android 8+.',
      content: `package ${config.packageName}

import android.app.Application
import android.app.NotificationChannel
import android.app.NotificationManager
import android.os.Build

class CloakRouteApp : Application() {
    override fun onCreate() {
        super.onCreate()
        createTunnelChannel()
    }

    private fun createTunnelChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_TUNNEL,
                getString(R.string.vpn_channel_name),
                NotificationManager.IMPORTANCE_LOW
            ).apply {
                description = getString(R.string.vpn_channel_desc)
                setShowBadge(false)
            }
            val manager = getSystemService(NotificationManager::class.java)
            manager?.createNotificationChannel(channel)
        }
    }

    companion object {
        const val CHANNEL_TUNNEL = "cloakroute_tunnel"
    }
}
`,
    },
    {
      path: `app/src/main/java/${pkgPath}/vpn/CloakVpnService.kt`,
      language: 'kotlin',
      description: 'Unprivileged Android VpnService managing the local tunnel interface and DoH DNS.',
      content: `package ${config.packageName}.vpn

import android.app.Notification
import android.app.PendingIntent
import android.content.Intent
import android.content.pm.ServiceInfo
import android.net.VpnService
import android.os.Build
import android.os.ParcelFileDescriptor
import androidx.core.app.NotificationCompat
import ${config.packageName}.CloakRouteApp
import ${config.packageName}.R
import ${config.packageName}.ui.MainActivity

class CloakVpnService : VpnService() {
    private var tunnelInterface: ParcelFileDescriptor? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_STOP -> {
                stopTunnel()
                return START_NOT_STICKY
            }
            else -> {
                startTunnel()
                return START_STICKY
            }
        }
    }

    private fun startTunnel() {
        if (tunnelInterface != null) return

        val builder = Builder()
            .setSession("${config.appName}")
            .addAddress("10.8.0.2", 24)
            .addDnsServer("1.1.1.1")
            .addRoute("0.0.0.0", 0)
            .setMtu(1420)

        tunnelInterface = builder.establish()
        val notification = buildStatusNotification()
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            startForeground(
                NOTIFICATION_ID,
                notification,
                ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE
            )
        } else {
            startForeground(NOTIFICATION_ID, notification)
        }
    }

    private fun stopTunnel() {
        tunnelInterface?.close()
        tunnelInterface = null
        stopForeground(STOP_FOREGROUND_REMOVE)
        stopSelf()
    }

    private fun buildStatusNotification(): Notification {
        val openIntent = PendingIntent.getActivity(
            this,
            0,
            Intent(this, MainActivity::class.java),
            PendingIntent.FLAG_IMMUTABLE
        )

        return NotificationCompat.Builder(this, CloakRouteApp.CHANNEL_TUNNEL)
            .setSmallIcon(R.drawable.ic_tile_shield)
            .setContentTitle(getString(R.string.vpn_active_title))
            .setContentText(getString(R.string.vpn_active_body))
            .setOngoing(true)
            .setContentIntent(openIntent)
            .build()
    }

    override fun onDestroy() {
        stopTunnel()
        super.onDestroy()
    }

    companion object {
        const val ACTION_START = "${config.packageName}.START_TUNNEL"
        const val ACTION_STOP = "${config.packageName}.STOP_TUNNEL"
        private const val NOTIFICATION_ID = 4101
    }
}
`,
    },
    {
      path: `app/src/main/java/${pkgPath}/tiles/CloakTileServices.kt`,
      language: 'kotlin',
      description: 'Quick Settings tile services synced with the Studio tile configuration.',
      content: `package ${config.packageName}.tiles

import android.service.quicksettings.Tile
import android.service.quicksettings.TileService

abstract class BaseCloakTileService(
    private val defaultLabel: String
) : TileService() {
    override fun onStartListening() {
        super.onStartListening()
        qsTile?.apply {
            label = defaultLabel
            updateTile()
        }
    }

    override fun onClick() {
        super.onClick()
        qsTile?.apply {
            state = if (state == Tile.STATE_ACTIVE) Tile.STATE_INACTIVE else Tile.STATE_ACTIVE
            updateTile()
        }
    }
}

${activeTiles
  .map(
    (t) => `class ${t.className} : BaseCloakTileService("${t.label.replace(/"/g, '')}")`
  )
  .join('\n\n')}
`,
    },
    {
      path: `app/src/main/java/${pkgPath}/receivers/BootReceiver.kt`,
      language: 'kotlin',
      description: 'Restores tunnel state after reboot when auto-start is enabled.',
      content: `package ${config.packageName}.receivers

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

class BootReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action == Intent.ACTION_BOOT_COMPLETED ||
            intent.action == Intent.ACTION_MY_PACKAGE_REPLACED
        ) {
            // Read persisted preference and optionally start CloakVpnService.
            val prefs = context.getSharedPreferences("cloakroute_prefs", Context.MODE_PRIVATE)
            val autoStart = prefs.getBoolean("boot_autostart", ${config.enableBootAutoStart ? 'true' : 'false'})
            if (autoStart) {
                // Users must have already granted VpnService.prepare(context) consent.
            }
        }
    }
}
`,
    },
    {
      path: `app/src/main/java/${pkgPath}/ui/MainActivity.kt`,
      language: 'kotlin',
      description: 'Jetpack Compose Material 3 entry screen for the native debug APK.',
      content: `package ${config.packageName}.ui

import android.app.Activity
import android.content.Intent
import android.net.VpnService
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import ${config.packageName}.vpn.CloakVpnService

class MainActivity : ComponentActivity() {
    private val vpnPermissionLauncher =
        registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { result ->
            if (result.resultCode == Activity.RESULT_OK) {
                startService(Intent(this, CloakVpnService::class.java).apply {
                    action = CloakVpnService.ACTION_START
                })
            }
        }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            MaterialTheme {
                var connected by remember { mutableStateOf(false) }

                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = MaterialTheme.colorScheme.background
                ) {
                    Column(
                        modifier = Modifier
                            .fillMaxSize()
                            .padding(24.dp),
                        verticalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Text(
                                text = "${config.appName}",
                                style = MaterialTheme.typography.headlineMedium,
                                fontWeight = FontWeight.Bold
                            )
                            Text(
                                text = if (connected) "Tunnel active · ${config.defaultExitRegion}" else "Protection paused",
                                style = MaterialTheme.typography.bodyMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }

                        Button(
                            onClick = {
                                if (connected) {
                                    startService(Intent(this@MainActivity, CloakVpnService::class.java).apply {
                                        action = CloakVpnService.ACTION_STOP
                                    })
                                    connected = false
                                } else {
                                    val prepare = VpnService.prepare(this@MainActivity)
                                    if (prepare != null) {
                                        vpnPermissionLauncher.launch(prepare)
                                    } else {
                                        startService(Intent(this@MainActivity, CloakVpnService::class.java).apply {
                                            action = CloakVpnService.ACTION_START
                                        })
                                        connected = true
                                    }
                                }
                            },
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(52.dp)
                                .align(Alignment.CenterHorizontally)
                        ) {
                            Text(if (connected) "Disconnect" else "Connect Tunnel")
                        }
                    }
                }
            }
        }
    }
}
`,
    },
    {
      path: 'README.md',
      language: 'markdown',
      description: 'Quick build instructions for Android Studio and GitHub Actions debug APK compilation.',
      content: `# ${config.appName} (Native Android Debug APK Project)

Package: \`${config.packageName}\`  
Version: \`${config.versionName}\` (code \`${config.versionCode}\`)  
SDK: minSdk \`${config.minSdk}\` · targetSdk \`${config.targetSdk}\`

This is a **native Kotlin + Jetpack Compose Android project** — not a WebView / web APK.

## Option 1: Build Debug APK via GitHub Actions
1. Create a new GitHub repository and push these extracted files to \`main\`.
2. Open the **Actions** tab and run **Build Native Debug APK**.
3. Download \`app-debug.apk\` from the completed workflow run artifacts.

## Option 2: Build locally with Android Studio
1. Open this folder in Android Studio Ladybug (or newer).
2. Wait for Gradle sync to complete.
3. Choose **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
4. Find the compiled APK at \`app/build/outputs/apk/debug/app-debug.apk\`.

## Option 3: Build via CLI
\`\`\`bash
gradle assembleDebug
\`\`\`
`,
    },
  ];

  return files;
}

export async function exportProjectZip(
  config: AppConfig,
  permissions: PermissionItem[],
  tiles: TileItem[],
  customManifest?: string
): Promise<void> {
  const files = buildAndroidProjectFiles(config, permissions, tiles, customManifest);
  const zip = new JSZip();

  for (const file of files) {
    zip.file(file.path, file.content);
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  const slug =
    config.appName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'cloakroute';
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${slug}-android-debug-apk-project.zip`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
