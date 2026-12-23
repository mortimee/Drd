package org.cloakroute.netguard.tiles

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

class CloakVpnTileService : BaseCloakTileService("CloakRoute")

class DnsShieldTileService : BaseCloakTileService("DNS Shield")

class KillSwitchTileService : BaseCloakTileService("Kill Switch")

class RotateExitTileService : BaseCloakTileService("Switch Exit")
