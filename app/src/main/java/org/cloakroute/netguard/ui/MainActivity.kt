package org.cloakroute.netguard.ui

import android.app.Activity
import android.content.Intent
import android.net.VpnService
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import org.cloakroute.netguard.vpn.CloakVpnService

class MainActivity : ComponentActivity() {
    private val vpnPermissionLauncher =
        registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { result ->
            if (result.resultCode == Activity.RESULT_OK) {
                startService(
                    Intent(this, CloakVpnService::class.java).apply {
                        action = CloakVpnService.ACTION_START
                    }
                )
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
                                text = "CloakRoute",
                                style = MaterialTheme.typography.headlineMedium,
                                fontWeight = FontWeight.Bold
                            )
                            Text(
                                text = if (connected) {
                                    "Tunnel active · Zurich, CH"
                                } else {
                                    "Protection paused"
                                },
                                style = MaterialTheme.typography.bodyMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }

                        Button(
                            onClick = {
                                if (connected) {
                                    startService(
                                        Intent(this@MainActivity, CloakVpnService::class.java).apply {
                                            action = CloakVpnService.ACTION_STOP
                                        }
                                    )
                                    connected = false
                                } else {
                                    val prepare = VpnService.prepare(this@MainActivity)
                                    if (prepare != null) {
                                        vpnPermissionLauncher.launch(prepare)
                                    } else {
                                        startService(
                                            Intent(this@MainActivity, CloakVpnService::class.java).apply {
                                                action = CloakVpnService.ACTION_START
                                            }
                                        )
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
