package org.cloakroute.netguard.receivers

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

class BootReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action == Intent.ACTION_BOOT_COMPLETED ||
            intent.action == Intent.ACTION_MY_PACKAGE_REPLACED
        ) {
            val prefs = context.getSharedPreferences("cloakroute_prefs", Context.MODE_PRIVATE)
            val autoStart = prefs.getBoolean("boot_autostart", true)
            if (autoStart) {
                // Start CloakVpnService only after user has granted VpnService consent.
            }
        }
    }
}
