"use strict";

let NoUpdate = false;

/*---------------------------------------------------------------------------------------------------------*/

function GetPlayerName() {
	let nLocalID = Players.GetLocalPlayer();

	if (nLocalID == null || nLocalID === -1) return;

	GameEvents.SendCustomGameEventToServer("Help:SetPlayerName", {
		playerid: nLocalID,
		name: Players.GetPlayerName(nLocalID),
	});
}

/*---------------------------------------------------------------------------------------------------------*/

function GetTeleportRequiresStop() {
	if (NoUpdate) {
		NoUpdate = false;
		return;
	}
	
	let nLocalID = Players.GetLocalPlayer();

	if (nLocalID == null || nLocalID === -1) return;

    let hPanel = $.CreatePanel("PopupSettings", $.GetContextPanel(), "CustomPopupSettings");
    hPanel.BLoadLayoutSnippet("OptionsTabContent");
    let hButton = hPanel.FindChildTraverse("GameOptions").GetChild(8);

	GameEvents.SendCustomGameEventToServer("Help:SetPlayerTeleportSettings", {
		playerid: nLocalID,
		value: hButton.checked,
	});

    hPanel.DeleteAsync(0);

	NoUpdate = true
}

/*---------------------------------------------------------------------------------------------------------*/

function GetPlayerInventorySlotsQuickCast() {
	QuickCastSlotSwitch = Game.GetKeybindForInventorySlot(0) == "" ? true : false;
	QuickCastSlot2Switch = Game.GetKeybindForInventorySlot(1) == "" ? true : false;
}

/*---------------------------------------------------------------------------------------------------------*/

(function () {
	GameEvents.Subscribe("Help:GetPlayerName", GetPlayerName);
	GameEvents.Subscribe("Help:GetPlayerTeleportSettings", GetTeleportRequiresStop);
})();