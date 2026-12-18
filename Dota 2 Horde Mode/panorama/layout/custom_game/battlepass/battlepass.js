(function () {
	GameEvents.Subscribe("local_data_loaded", LocalDataLoaded);
	GameEvents.Subscribe("apply_global_hud_effect", ApplyGlobalEffect);
	GameEvents.Subscribe("remove_global_hud_effect", RemoveGlobalEffect);
	//GameEvents.Subscribe("dota_player_update_selected_unit", ReapplyPortraitEffect);
	//GameEvents.Subscribe("unit_switched_callback", ReapplyPortraitEffectCallBack);
	//GameEvents.Subscribe("activate_teleport_req_stop", SwitchTeleportStop);
	//GameEvents.Subscribe("activate_quickcast_slot", SwitchQuickCast);
	//GameEvents.Subscribe("activate_quickcast_slot2", SwitchQuickCast2);
	GameEvents.Subscribe("getplayercolor", SetPlayerColor);
	GameEvents.Subscribe("display_tip", DisplayTip);
	GameEvents.Subscribe("update_cosmetic_hero_image", UpdateHeroImage);
	GameEvents.Subscribe("load_custom_portrait", LoadCustomPortrait);

	$.RegisterForUnhandledEvent("DOTASettingsChanged", GetPlayerSetings);
	$.Schedule(0.1, PregameSetup);
})();

function GetPlayerSetings() {
	GetPlayerInventorySlotsQuickCast();
	GetTeleportRequiresStop();
	RegisterHighFive();
	RegisterSpray();

	/*$.Schedule(1, () => {
		for (let i = 0; i < cosmeticAbilities.length; i++) {
			AddCosmeticAbility(i);
		}
	});*/
}

function PregameSetup() {
	if (Game.GetState() === DOTA_GameState.DOTA_GAMERULES_STATE_PRE_GAME) {
		$.Schedule(0.5, LocalDataLoaded);
		$.Schedule(0.5, LoadBasics);
	} else {
		$.Schedule(0.1, PregameSetup);
	}
}

function LaunchHordeHighFive() {
	if (
		GameUI.IsControlDown() &&
		Entities.IsControllableByPlayer(Players.GetLocalPlayerPortraitUnit(), Players.GetLocalPlayer())
	) {
		GameEvents.SendCustomGameEventToServer("highfive_request", { playerid: Players.GetLocalPlayer() });
	} else {
		if (Entities.IsControllableByPlayer(Players.GetLocalPlayerPortraitUnit(), Players.GetLocalPlayer())) {
			let hIndex = Players.GetLocalPlayerPortraitUnit();
			let itemAbility = Entities.GetItemInSlot(hIndex, 0);
			if (itemAbility != null) {
				if (!QuickCastSlotSwitch)
					Abilities.ExecuteAbility(itemAbility, hIndex, QuickCastSlotSwitch);
				else
					CastItem(itemAbility, hIndex)
			}
		} else {
			let hIndex = Players.GetPlayerHeroEntityIndex(Players.GetLocalPlayer());
			let itemAbility = Entities.GetItemInSlot(hIndex, 0);
			if (itemAbility != null) {
				if (!QuickCastSlotSwitch)
					Abilities.ExecuteAbility(itemAbility, hIndex, QuickCastSlotSwitch);
				else
					CastItem(itemAbility, hIndex)
			}
		}
	}
}

function LaunchHordeSpray() {
	let nPlayerID = Players.GetLocalPlayer();
	let hCurrentUnit = Players.GetLocalPlayerPortraitUnit();

	if (GameUI.IsControlDown() && Entities.IsControllableByPlayer(hCurrentUnit, nPlayerID)) {
		GameEvents.SendCustomGameEventToServer("spray_request", { playerid: nPlayerID });
	} else {
		if (Entities.IsControllableByPlayer(hCurrentUnit, nPlayerID)) {
			let hIndex = hCurrentUnit;
			let itemAbility = Entities.GetItemInSlot(hIndex, 1);
			if (itemAbility != null) {
				if (!QuickCastSlot2Switch)
					Abilities.ExecuteAbility(itemAbility, hIndex, QuickCastSlot2Switch);
				else
					CastItem(itemAbility, hIndex)
			}
		} else {
			let hIndex = Players.GetPlayerHeroEntityIndex(nPlayerID);
			let itemAbility = Entities.GetItemInSlot(hIndex, 1);
			if (itemAbility != null)
				if (!QuickCastSlot2Switch)
					Abilities.ExecuteAbility(itemAbility, hIndex, QuickCastSlot2Switch);
				else
					CastItem(itemAbility, hIndex)
		}
	}
}

function CastItem(nItemEID, nUnitEID) {
	const vScreenPos = GameUI.GetCursorPosition();
	const vWorldPos = GameUI.GetScreenWorldPosition(vScreenPos);
	const hEntities = GameUI.FindScreenEntities(vScreenPos);

	GameEvents.SendCustomGameEventToServer("cast_item", {
		playerid: Players.GetLocalPlayer(), 
		item_eid: nItemEID,
		unit_eid: nUnitEID,
		entities: hEntities,
		location: vWorldPos,
		behavior: Abilities.GetBehavior(nItemEID)
	});
}

function RegisterHighFive() { 
	let sRandomString = Math.random().toString(36).substr(2, 5);

	if (sKey1) {
		Game.CreateCustomKeyBind(sKey1, "");
	}

	sKey1 = Game.GetKeybindForInventorySlot(0) == "" ? Game.GetKeybindForCommand(98) : Game.GetKeybindForInventorySlot(0);
	Game.AddCommand(sRandomString, LaunchHordeHighFive, "", 0);
	Game.CreateCustomKeyBind(sKey1, sRandomString);
}

function RegisterSpray() {
	let sRandomString = Math.random().toString(36).substr(2, 5);

	if (sKey2) {
		Game.CreateCustomKeyBind(sKey2, "");
	}

	sKey2 = Game.GetKeybindForInventorySlot(1) == "" ? Game.GetKeybindForCommand(99) : Game.GetKeybindForInventorySlot(1);
	Game.AddCommand(sRandomString, LaunchHordeSpray, "", 0);
	Game.CreateCustomKeyBind(sKey2, sRandomString);
}

function RecreateBattlepass() {
	$("#PatreonPetsContent").RemoveAndDeleteChildren();
	$("#PatreonEmblemsContent").RemoveAndDeleteChildren();
	$("#BpRewardsContent").RemoveAndDeleteChildren();
	$.CreatePanel("Panel", $("#BpWindowMainPatreon"), "PatreonPetsContent");
	$.CreatePanel("Panel", $("#BpWindowMainPatreon"), "PatreonEmblemsContent");
	$.CreatePanel("Panel", $("#BpWindowMainRewards"), "BpRewardsContent");
	LocalDataLoaded();
}

function SetPatreonSelected() {
	$("#BpWindowMainPatreon").visible = true;
	$("#BpWindowMainRewards").visible = false;
	$("#BpWindowPatreonButton").checked = true;
	SetPetsSelected();
}

function SetBpSelected() {
	$("#BpWindowMainRewards").visible = true;
	$("#BpWindowMainPatreon").visible = false;
	$("#BpWindowRewardsButton").checked = true;
	SetRewardsSelected();
}

function SetPetsSelected() {
	$("#RBPatreonPets").checked = true;
	$("#PatreonPetsContent").visible = true;
}

function SetRewardsSelected() {
	$("#RBBpRewards").checked = true;
	$("#BpRewardsContent").visible = true;
}

function SwitchToPatreon() {
	$("#BpWindowMainPatreon").visible = true;
	$("#BpWindowMainRewards").visible = false;
	$("#BpRewardsContent").visible = false;
	$("#BpSettingsContent").visible = false;
	SetPetsSelected();
}

function SwitchToRewards() {
	$("#BpWindowMainPatreon").visible = false;
	$("#BpWindowMainRewards").visible = true;
	$("#PatreonEmblemsContent").visible = false;
	$("#PatreonPetsContent").visible = false;
	$("#PatreonSettingsContent").visible = false;
	SetRewardsSelected();
}

function SwitchToPatreonPets() {
	$("#PatreonPetsContent").visible = true;
	$("#PatreonEmblemsContent").visible = false;
	$("#PatreonSettingsContent").visible = false;
}

function SwitchToPatreonEmblems() {
	$("#PatreonEmblemsContent").visible = true;
	$("#PatreonPetsContent").visible = false;
	$("#PatreonSettingsContent").visible = false;
}

function SwitchToPatreonSettings() {
	$("#PatreonSettingsContent").visible = true;
	$("#PatreonEmblemsContent").visible = false;
	$("#PatreonPetsContent").visible = false;
}

function SwitchToBpRewards() {
	$("#BpRewardsContent").visible = true;
	$("#BpArmoryContent").visible = false;
	$("#BpSettingsContent").visible = false;
}

function SwitchToBpArmory() {
	$("#BpArmoryContent").visible = true;
	$("#BpRewardsContent").visible = false;
	$("#BpSettingsContent").visible = false;
}

function SwitchToBpSettings() {
	$("#BpSettingsContent").visible = true;
	$("#BpRewardsContent").visible = false;
	$("#BpArmoryContent").visible = false;
}

function LoadDifficultyIcon() {
	let colors = {
		Easy: "#5ebd51",
		Medium: "#dbde54",
		Hard: "#ff7e22",
		Ultra: "#ff2222",
	};

	let icon_path = {
		Easy: "file://{resources}/images/custom_game/difficulty/easy.png",
		Medium: "file://{resources}/images/custom_game/difficulty/medium.png",
		Hard: "file://{resources}/images/custom_game/difficulty/hard.png",
		Ultra: "file://{resources}/images/custom_game/difficulty/ultra.png",
	};

	const data = CustomNetTables.GetTableValue("horde_game", "difficulty");

	if (data == null) {
		$.Schedule(0.2, LoadDifficultyIcon);
		return;
	}

	$("#DifficultyImage").SetImage(icon_path[data.name]);

	$("#DifficultyImage").SetPanelEvent("onmouseover", () => {
		$.DispatchEvent(
			"DOTAShowTextTooltip",
			$("#DifficultyImage"),
			'Difficulty: <font color="' + colors[data.name] + '">' + data.name + "</font>"
		);
	});

	$("#DifficultyImage").SetPanelEvent("onmouseout", () => {
		$.DispatchEvent("DOTAHideTextTooltip");
	});
}

function SetPlayerColor() {
	let pcolor = Players.GetPlayerColor(Players.GetLocalPlayer());
	//$.Msg("received event, color is " + pcolor)
	GameEvents.SendCustomGameEventToServer("save_player_color", {
		playerid: Players.GetLocalPlayer(),
		color: pcolor.toString(),
	});
}

function SwitchPetEffects(sound) {
	if (!PetEffectSwitch) {
		PetEffectSwitch = 1;
		$("#AllowPetEffectsButtonCircle").style.transform = "translateX(24px)";
		$("#AllowPetEffectsButtonContainerActive").style.width = "100%";
		GameEvents.SendCustomGameEventToServer("enable_pet_effects", { playerid: Players.GetLocalPlayer() });
	} else {
		PetEffectSwitch = 0;
		$("#AllowPetEffectsButtonCircle").style.transform = "none";
		$("#AllowPetEffectsButtonContainerActive").style.width = "0%";
		GameEvents.SendCustomGameEventToServer("disable_pet_effects", { playerid: Players.GetLocalPlayer() });
	}
	equipButtonEvents["SwitchEffectButton"] = GameEvents.Subscribe(
		"pet_effects_switched",
		SetSwitchPetEffectsButtonReady
	);
	$("#AllowPetEffectsButton").SetPanelEvent("onactivate", () => {});
	if (!sound) Game.EmitSound("ui.click_alt");
}

function SetSwitchPetEffectsButtonReady() {
	GameEvents.Unsubscribe(equipButtonEvents["SwitchEffectButton"]);
	$("#AllowPetEffectsButton").SetPanelEvent("onactivate", () => {
		SwitchPetEffects();
	});
}

function SwitchPetFly(sound) {
	if (!PetFlySwitch) {
		PetFlySwitch = 1;
		$("#AllowPetFlyButtonCircle").style.transform = "translateX(24px)";
		$("#AllowPetFlyButtonContainerActive").style.width = "100%";
		GameEvents.SendCustomGameEventToServer("enable_pet_fly", { playerid: Players.GetLocalPlayer() });
	} else {
		PetFlySwitch = 0;
		$("#AllowPetFlyButtonCircle").style.transform = "none";
		$("#AllowPetFlyButtonContainerActive").style.width = "0%";
		GameEvents.SendCustomGameEventToServer("disable_pet_fly", { playerid: Players.GetLocalPlayer() });
	}
	equipButtonEvents["SwitchFlyButton"] = GameEvents.Subscribe("pet_fly_switched", SetSwitchPetFlyButtonReady);
	$("#AllowPetFlyButton").SetPanelEvent("onactivate", () => {});
	if (!sound) Game.EmitSound("ui.click_alt");
}

function SetSwitchPetFlyButtonReady() {
	GameEvents.Unsubscribe(equipButtonEvents["SwitchFlyButton"]);
	$("#AllowPetFlyButton").SetPanelEvent("onactivate", () => {
		SwitchPetFly();
	});
}

/*function SwitchTeleportStop(sound) {
	if (!TeleportStopSwitch) {
		TeleportStopSwitch = 1;
		$("#TeleportStopButtonCircle").style.transform = "translateX(24px)";
		$("#TeleportStopButtonContainerActive").style.width = "100%";
		GameEvents.SendCustomGameEventToServer("enable_teleport_req_stop", { playerid: Players.GetLocalPlayer() });
	} else {
		TeleportStopSwitch = 0;
		$("#TeleportStopButtonCircle").style.transform = "none";
		$("#TeleportStopButtonContainerActive").style.width = "0%";
		GameEvents.SendCustomGameEventToServer("disable_teleport_req_stop", { playerid: Players.GetLocalPlayer() });
	}
	equipButtonEvents["SwitchTeleportStopButton"] = GameEvents.Subscribe(
		"teleport_req_stop_switched",
		SetSwitchTeleportStopButtonReady
	);
	$("#TeleportStopButton").SetPanelEvent("onactivate", () => {});
	if (!sound) {
		Game.EmitSound("ui.click_alt");
	}
}

function SetSwitchTeleportStopButtonReady() {
	GameEvents.Unsubscribe(equipButtonEvents["SwitchTeleportStopButton"]);
	$("#TeleportStopButton").SetPanelEvent("onactivate", () => {
		SwitchTeleportStop();
	});
}*/

function SwitchQuickCast(sound) {
	if (!QuickCastSlotSwitch) {
		QuickCastSlotSwitch = 1;
		$("#QuickCastButtonCircle").style.transform = "translateX(24px)";
		$("#QuickCastButtonContainerActive").style.width = "100%";
		GameEvents.SendCustomGameEventToServer("enable_quickcast_slot", { playerid: Players.GetLocalPlayer() });
	} else {
		QuickCastSlotSwitch = 0;
		$("#QuickCastButtonCircle").style.transform = "none";
		$("#QuickCastButtonContainerActive").style.width = "0%";
		GameEvents.SendCustomGameEventToServer("disable_quickcast_slot", { playerid: Players.GetLocalPlayer() });
	}
	equipButtonEvents["SwitchQuickCastButton"] = GameEvents.Subscribe(
		"quickcast_slot_switched",
		SetSwitchQuickCastButtonReady
	);
	$("#QuickCastButton").SetPanelEvent("onactivate", () => {});
	if (!sound) {
		Game.EmitSound("ui.click_alt");
	}
}

function SetSwitchQuickCastButtonReady() {
	GameEvents.Unsubscribe(equipButtonEvents["SwitchQuickCastButton"]);
	$("#QuickCastButton").SetPanelEvent("onactivate", () => {
		SwitchQuickCast();
	});
}

function SwitchQuickCast2(sound) {
	if (!QuickCastSlot2Switch) {
		QuickCastSlot2Switch = 1;
		$("#QuickCastButtonCircle2").style.transform = "translateX(24px)";
		$("#QuickCastButtonContainerActive2").style.width = "100%";
		GameEvents.SendCustomGameEventToServer("enable_quickcast_slot2", { playerid: Players.GetLocalPlayer() });
	} else {
		QuickCastSlot2Switch = 0;
		$("#QuickCastButtonCircle2").style.transform = "none";
		$("#QuickCastButtonContainerActive2").style.width = "0%";
		GameEvents.SendCustomGameEventToServer("disable_quickcast_slot2", { playerid: Players.GetLocalPlayer() });
	}
	equipButtonEvents["SwitchQuickCastButton2"] = GameEvents.Subscribe(
		"quickcast_slot2_switched",
		SetSwitchQuickCastButton2Ready
	);
	$("#QuickCastButton2").SetPanelEvent("onactivate", () => {});
	if (!sound) {
		Game.EmitSound("ui.click_alt");
	}
}

function SetSwitchQuickCastButton2Ready() {
	GameEvents.Unsubscribe(equipButtonEvents["SwitchQuickCastButton2"]);
	$("#QuickCastButton2").SetPanelEvent("onactivate", () => {
		SwitchQuickCast2();
	});
}

function LoadBasics() {
	RegisterHighFive();
	RegisterSpray();

	$.Schedule(1, () => {
		//LoadPatreonButton();
		HidePatreonSection();
		LoadDiscordButton();
		LoadWikiButton();

		$.Schedule(1, () => {
			for (let i = 0; i < cosmeticAbilities.length; i++) {
				AddCosmeticAbility(i);
			}
		});
		
		Update();
	});

	FixHud();

	let sHeroName = Players.GetPlayerSelectedHero(Game.GetLocalPlayerID());
	if (sHeroName == "npc_dota_hero_ceres" || sHeroName == "npc_dota_hero_accursed_demon" || sHeroName == "npc_dota_hero_merlin" || sHeroName == "npc_dota_hero_undead_bandit") {
		GameEvents.SendEventClientSide("force_wheel_update", {});
		$.Schedule(0.05, () => {
			GameEvents.SendEventClientSide("force_wheel_update_2", {});
		});
	}
}

function LocalDataLoaded() {
	let localPlayerID = Game.GetLocalPlayerID();
	let localPlayerStats = CustomNetTables.GetTableValue("local_data", "localboard" + localPlayerID);

	if (localPlayerStats == null) {
		$.Schedule(0.2, LocalDataLoaded);
		return;
	}

	let levelLabel = $("#BpLevelNumber");
	let levelPointsLabel = $("#BpLevelNextRemainingNumber");
	let levelPointsProgress = $("#BpLevelNextRemainingBarLeft");

	let currentLevel = Math.floor(localPlayerStats.bp_points / 1000);
	let currentPoints = Math.round(localPlayerStats.bp_points - currentLevel * 1000);

	levelLabel.text = 1 + currentLevel;
	levelPointsLabel.text = currentPoints + "/1000";
	levelPointsProgress.style.width = currentPoints / 10 + "%";
	CreatePatreonPetList();
	CreatePatreonEffectList();
	CreateBattlepassRewardsList();
	CreateBattlepassArmoryList();
	AddTipButton();

	$.Msg("BP Loaded!");
}

function ToggleBP() {
	let state = $("#BPWindow");
	if (state.style.opacity == "0.0" || state.style.opacity == null) {
		Game.EmitSound("ui.match_open");
		state.style.opacity = "0.98";
		state.style.transform = "none";
		state.style.visibility = "visible";
	} else {
		Game.EmitSound("ui.match_close");
		state.style.opacity = "0.0";
		state.style.transform = "translateY(-400px)";
		$.Schedule(0.3, CollapseBP);
	}
}

function CollapseBP() {
	$("#BPWindow").style.visibility = "collapse";
}

function ToggleSpraySettings() {
	$.Msg("Toggl")
}

function CreatePatreonPetList() {
	for (i = 0; i < pets.length; i++) {
		AddPatreonPet(pets[i][0], pets[i][1], pets[i][2]);
	}
	$("#BPButton").visible = true;
	SwitchPetEffects(true);
	SwitchPetFly(true);

	$("#HelpIcon").SetPanelEvent("onmouseover", () => {
		$.DispatchEvent("DOTAShowTextTooltip", $("#HelpIcon"), "Pets can only fly once you reach level 6");
	});
	$("#HelpIcon").SetPanelEvent("onmouseout", () => {
		$.DispatchEvent("DOTAHideTextTooltip");
	});
}

function AddPatreonPet(tier, name, imageSrc) {
	let localPlayerID = Game.GetLocalPlayerID();
	let localPlayerStats = CustomNetTables.GetTableValue("local_data", "localboard" + localPlayerID);

	let data_arrays = new Array();
	data_arrays["Devourling"] = new Array(devourlings, "DevourlingButton", 23);
	data_arrays["Doomling"] = new Array(doomlings, "DoomlingButton", 24);
	data_arrays["Huntling"] = new Array(huntlings, "HuntlingButton", 25);
	data_arrays["Krobeling"] = new Array(krobelings, "KrobelingButton", 26);
	data_arrays["Seekling"] = new Array(seeklings, "SeeklingButton", 27);
	data_arrays["Venoling"] = new Array(venolings, "VenolingButton", 28);
	data_arrays["Exalted Pets"] = new Array(exalted_pets, "ExaltedPetButton", 33);
	data_arrays["Baby Roshan"] = new Array(roshans, "RoshanButton", 0);
	data_arrays["Golem"] = new Array(golems, "GolemButton", 32);
	data_arrays["Special Roshan"] = new Array(cool_roshans, "SpecialRoshanButton", 1);
	data_arrays["Brightskye"] = new Array(brightskye, "BrightskyeButton", 2);
	data_arrays["Demiheroes"] = new Array(demiheroes, "DemiheroButton", 31);

	let panel = $.CreatePanel("Panel", $("#PatreonPetsContent"), "");
	panel.BLoadLayoutSnippet("Pet");
	panel.SetDialogVariable("PetName", name);
	panel.SetDialogVariable("PetTier", tier);
	panel.FindChildTraverse("PetImage").SetImage(imageSrc);
	panel.FindChildTraverse("PetTier").style.color = tiers[tier][1];

	if (tiers[tier][0] <= tiers[localPlayerStats.donator][0]) {
		panel.FindChildTraverse("EnablePet").SetHasClass("deactivated", false);
		panel.FindChildTraverse("EnablePet").SetHasClass("activated", true);
		panel.FindChildTraverse("EnablePet").SetPanelEvent("onactivate", () => {
			EquipPet(name);
			SetUnequipPetButton(panel.FindChildTraverse("EnablePet"), panel.FindChildTraverse("EnablePetLabel"), name);
			petButtons[name] = new Array(
				panel.FindChildTraverse("EnablePet"),
				panel.FindChildTraverse("EnablePetLabel")
			);
		});
	}

	if (data_arrays[name]) {
		let usedArray = data_arrays[name][0];
		let usedClass = data_arrays[name][1];
		let btId = data_arrays[name][2];
		let rsName = usedArray[0][0];
		let rsImage = usedArray[0][1];
		if (tiers[tier][0] <= tiers[localPlayerStats.donator][0]) {
			panel.FindChildTraverse("EnablePet").SetHasClass("deactivated", false);
			panel.FindChildTraverse("EnablePet").SetHasClass("activated", true);
			panel.FindChildTraverse("EnablePet").SetPanelEvent("onactivate", () => {
				EquipPet(rsName);
				SetUnequipPetButton(
					panel.FindChildTraverse("EnablePet"),
					panel.FindChildTraverse("EnablePetLabel"),
					rsName
				);
				petButtons[rsName] = new Array(
					panel.FindChildTraverse("EnablePet"),
					panel.FindChildTraverse("EnablePetLabel")
				);
			});
		}
		panel.SetDialogVariable("PetName", rsName);
		panel.FindChildTraverse("PetImage").SetImage(rsImage);
		for (j = 0; j < usedArray.length; j++) {
			let currentName = usedArray[j][0];
			let currentImage = usedArray[j][1];
			let roshOption = $.CreatePanel("Panel", panel.FindChildTraverse("RoshanOptions"), "BabyRoshanOption");
			roshOption.BLoadLayoutSnippet("BabyRoshanOption");
			roshOption.FindChildTraverse("ChooseRoshan").SetHasClass(usedClass + j, true);
			roshOption.FindChildTraverse("ChooseRoshan").SetPanelEvent("onactivate", () => {
				panel.SetDialogVariable("PetName", currentName);
				panel.FindChildTraverse("PetImage").SetImage(currentImage);
				Game.EmitSound("ui_rollover_today");
				if (selectedXButton[btId] != null) {
					selectedXButton[btId].SetHasClass("RoshanButtonSelected", false);
				}
				selectedXButton[btId] = roshOption.FindChildTraverse("ChooseRoshan");
				roshOption.FindChildTraverse("ChooseRoshan").SetHasClass("RoshanButtonSelected", true);
				if (tiers[tier][0] <= tiers[localPlayerStats.donator][0]) {
					panel.FindChildTraverse("EnablePet").SetPanelEvent("onactivate", () => {
						EquipPet(currentName);
						SetUnequipPetButton(
							panel.FindChildTraverse("EnablePet"),
							panel.FindChildTraverse("EnablePetLabel"),
							currentName
						);
						petButtons[currentName] = new Array(
							panel.FindChildTraverse("EnablePet"),
							panel.FindChildTraverse("EnablePetLabel")
						);
					});
				}
				if (selectedPetButton != null && selectedPetButton[0] == panel.FindChildTraverse("EnablePet")) {
					selectedPetButton[2] = currentName;
					panel.FindChildTraverse("EnablePet").SetHasClass("unequip", false);
					panel.FindChildTraverse("EnablePet").SetHasClass("reequip", true);
					panel.FindChildTraverse("EnablePetLabel").text = "REEQUIP";
				}
			});
			if (j == 0) {
				selectedXButton[btId] = roshOption.FindChildTraverse("ChooseRoshan");
				roshOption.FindChildTraverse("ChooseRoshan").SetHasClass("RoshanButtonSelected", true);
			}
		}
	}
}

//*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/ Pets */*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/
function EquipPet(name) {
	GameEvents.SendCustomGameEventToServer("equip_pet", { playerid: Players.GetLocalPlayer(), petname: name });
	Game.EmitSound("BP.Equip.Pet");
}

function UnequipPet(name) {
	GameEvents.SendCustomGameEventToServer("unequip_pet", { playerid: Players.GetLocalPlayer(), petname: name });
	Game.EmitSound("ui_rollover_logo");
}

function SetUnequipPetButton(button, label, name) {
	equipButtonEvents[name] = GameEvents.Subscribe("pet_equipped", SetUnequipButtonReady);
	button.SetPanelEvent("onactivate", () => {});
	button.SetHasClass("activated", false);
	button.SetHasClass("deactivated", true);
	label.text = "UNEQUIP";

	if (selectedPetButton == null) {
		selectedPetButton = new Array(button, label, name);
	} else if (selectedPetButton[0] != button) {
		defaultPreviousButton(selectedPetButton[0], selectedPetButton[1], selectedPetButton[2]);
		selectedPetButton = null;
		selectedPetButton = new Array(button, label, name);
	}

	if (buttonSaver[name] == null) {
		buttonSaver[name] = new Array(button, label, name);
	}
}

function SetUnequipButtonReady(button) {
	GameEvents.Unsubscribe(equipButtonEvents[button.name]);
	let name = button.name;
	let petButton = buttonSaver[name];

	petButton[0].SetPanelEvent("onactivate", () => {
		UnequipPet(name);
		SetEquipPetButton(petButton[0], petButton[1], name);
	});
	petButton[0].SetHasClass("deactivated", false);
	petButton[0].SetHasClass("reequip", false);
	petButton[0].SetHasClass("unequip", true);
}

function SetEquipPetButton(button, label, name) {
	unequipButtonEvents[name] = GameEvents.Subscribe("pet_unequipped", SetEquipButtonReady);

	button.SetPanelEvent("onactivate", () => {});
	button.SetHasClass("unequip", false);
	button.SetHasClass("deactivated", true);
	label.text = "EQUIP";
}
function SetEquipButtonReady(button) {
	GameEvents.Unsubscribe(unequipButtonEvents[button.name]);
	let name = button.name;
	let petButton = buttonSaver[name];

	petButton[0].SetPanelEvent("onactivate", () => {
		EquipPet(name);
		SetUnequipPetButton(petButton[0], petButton[1], name);
	});
	petButton[0].SetHasClass("deactivated", false);
	petButton[0].SetHasClass("reequip", false);
	petButton[0].SetHasClass("activated", true);
}

function defaultPreviousButton(button, label, name) {
	button.SetPanelEvent("onactivate", () => {
		EquipPet(name);
		SetUnequipPetButton(button, label, name);
	});
	button.SetHasClass("unequip", false);
	button.SetHasClass("reequip", false);
	button.SetHasClass("activated", true);
	label.text = "EQUIP";
}

//*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/

function CreatePatreonEffectList() {
	for (i = 0; i < heroEffects.length; i++) {
		AddPatreonEffect(heroEffects[i][0], heroEffects[i][1], heroEffects[i][2]);
	}
}

function AddPatreonEffect(tier, name, imageSrc) {
	let localPlayerID = Game.GetLocalPlayerID();
	let localPlayerStats = CustomNetTables.GetTableValue("local_data", "localboard" + localPlayerID);

	let data_arrays = new Array();
	data_arrays["HUD Effect"] = new Array(hpbar, "HpBarButton", 3);
	data_arrays["Emblem"] = new Array(emblems, "EmblemButton", 4);
	data_arrays["Special High Five"] = new Array(special_highfive, "SpecialHighFive", 22);
	data_arrays["T1 Ambient"] = new Array(t1_ambient, "TierOneAmbientButton", 29);
	data_arrays["T2 Ambient"] = new Array(t2_ambient, "TierTwoAmbientButton", 30);

	let panel = $.CreatePanel("Panel", $("#PatreonEmblemsContent"), "");
	panel.BLoadLayoutSnippet("Emblem");
	panel.SetDialogVariable("EmblemName", name);
	panel.SetDialogVariable("EmblemTier", tier);
	panel.FindChildTraverse("EmblemImage").SetImage(imageSrc);
	panel.FindChildTraverse("EmblemTier").style.color = tiers[tier][1];

	if (tiers[tier][0] <= tiers[localPlayerStats.donator][0]) {
		panel.FindChildTraverse("EnableEmblem").SetHasClass("deactivated", false);
		panel.FindChildTraverse("EnableEmblem").SetHasClass("activated", true);
		panel.FindChildTraverse("EnableEmblem").SetPanelEvent("onactivate", () => {
			EquipEffect(name);
			SetUnequipEmblemButton(
				panel.FindChildTraverse("EnableEmblem"),
				panel.FindChildTraverse("EnableEmblemLabel"),
				name
			);
			effectButtons[name] = new Array(
				panel.FindChildTraverse("EnableEmblem"),
				panel.FindChildTraverse("EnableEmblemLabel")
			);
		});
	}

	if (data_arrays[name][2] != null) {
		let usedArray = data_arrays[name][0];
		let usedClass = data_arrays[name][1];
		let btId = data_arrays[name][2];
		let eName = usedArray[0][0];
		let eImage = usedArray[0][1];

		if (tiers[tier][0] <= tiers[localPlayerStats.donator][0]) {
			panel.FindChildTraverse("EnableEmblem").SetHasClass("deactivated", false);
			panel.FindChildTraverse("EnableEmblem").SetHasClass("activated", true);
			panel.FindChildTraverse("EnableEmblem").SetPanelEvent("onactivate", () => {
				EquipEffect(eName);
				SetUnequipEmblemButton(
					panel.FindChildTraverse("EnableEmblem"),
					panel.FindChildTraverse("EnableEmblemLabel"),
					eName
				);
				effectButtons[eName] = new Array(
					panel.FindChildTraverse("EnableEmblem"),
					panel.FindChildTraverse("EnableEmblemLabel")
				);
				panelClaimed[name] = true;
			});
		}
		panel.SetDialogVariable("EmblemName", eName);
		panel.FindChildTraverse("EmblemImage").SetImage(eImage);
		for (j = 0; j < usedArray.length; j++) {
			let currentName = usedArray[j][0];
			let currentImage = usedArray[j][1];
			helper[currentName] = name;
			let embOption = $.CreatePanel("Panel", panel.FindChildTraverse("EmblemOptions"), "EmblemOption");
			embOption.BLoadLayoutSnippet("EmblemOption");
			embOption.FindChildTraverse("ChooseEmblem").SetHasClass(usedClass + j, true);
			embOption.FindChildTraverse("ChooseEmblem").SetPanelEvent("onactivate", () => {
				panel.SetDialogVariable("EmblemName", currentName);
				panel.FindChildTraverse("EmblemImage").SetImage(currentImage);
				Game.EmitSound("ui_rollover_today");
				if (selectedXButton[btId] != null) {
					selectedXButton[btId].SetHasClass("EmblemButtonSelected", false);
				}
				selectedXButton[btId] = embOption.FindChildTraverse("ChooseEmblem");
				embOption.FindChildTraverse("ChooseEmblem").SetHasClass("EmblemButtonSelected", true);
				if (tiers[tier][0] <= tiers[localPlayerStats.donator][0]) {
					panel.FindChildTraverse("EnableEmblem").SetPanelEvent("onactivate", () => {
						EquipEffect(currentName);
						SetUnequipEmblemButton(
							panel.FindChildTraverse("EnableEmblem"),
							panel.FindChildTraverse("EnableEmblemLabel"),
							currentName
						);
						effectButtons[currentName] = new Array(
							panel.FindChildTraverse("EnableEmblem"),
							panel.FindChildTraverse("EnableEmblemLabel")
						);
						panelClaimed[name] = true;
					});
				}
				if (panelClaimed[name] == true) {
					panel.FindChildTraverse("EnableEmblem").SetHasClass("unequip", false);
					panel.FindChildTraverse("EnableEmblem").SetHasClass("reequip", true);
					panel.FindChildTraverse("EnableEmblemLabel").text = "REAPPLY";
				}
			});
			if (j == 0) {
				selectedXButton[btId] = embOption.FindChildTraverse("ChooseEmblem");
				embOption.FindChildTraverse("ChooseEmblem").SetHasClass("EmblemButtonSelected", true);
			}
		}
	}
}

function EquipEffect(name) {
	GameEvents.SendCustomGameEventToServer("equip_effect", { playerid: Players.GetLocalPlayer(), effectname: name });
	if (portraitStreak[name] != null) {
		const container2 = $.GetContextPanel()
			.GetParent()
			.GetParent()
			.GetParent()
			.GetParent()
			.FindChildTraverse("PortraitGroup");
		if (container2) {
			//container2.BCreateChildren('<DOTAParticleScenePanel id="PortraitStreakParticle" particleonly="true" cameraOrigin="-300 0 150" lookAt="0 0 180" fov="50" hittest="false" particleName="' + portraitStreak[name][2] + '"/>')

			for (let i = 0; i < container2.GetChildCount(); i++) {
				let hCurrentPanel = container2.GetChild(i);
				if (hCurrentPanel && hCurrentPanel.BHasClass("MyPortraitStreakParticle")) {
					hCurrentPanel.DeleteAsync(0);
				}
			}

			$.CreatePanel(`DOTAParticleScenePanel`, container2, "PortraitStreakParticle", {
				class: "MyPortraitStreakParticle",
				particleonly: "true",
				cameraOrigin: "-300 0 150",
				lookAt: "0 0 180",
				fov: "50",
				hittest: "false",
				particleName: portraitStreak[name][2],
			});

			//container2.FindChildTraverse("PortraitStreakParticle").visible = true;
			container2.FindChildTraverse("PortraitStreakParticleBorder").style.opacity = "1";
			container2.FindChildTraverse("PortraitStreakParticleBorder").style.backgroundImage =
				portraitStreak[name][3];
		}
	}
	Game.EmitSound("BP.Equip.Pet");
}

function ApplyGlobalEffect(params) {
	let name = params.name;
	let playerid = params.playerid;
	let hero = params.hero;
	let updated = false;
	if (portraitStreak[name] != null) {
		const container = $.GetContextPanel()
			.GetParent()
			.GetParent()
			.GetParent()
			.GetParent()
			.FindChildTraverse("RadiantPlayer" + playerid);
		//container.BCreateChildren('<DOTAParticleScenePanel id="StreakParticle" particleonly="true" cameraOrigin="-400 0 150" lookAt="0 0 30" fov="40" hittest="false" particleName="' + portraitStreak[name][0] + '"/>')

		for (let i = 0; i < container.GetChildCount(); i++) {
			let hCurrentPanel = container.GetChild(i);
			if (hCurrentPanel && hCurrentPanel.BHasClass("MyStreakParticle")) {
				hCurrentPanel.DeleteAsync(0);
			}
		}

		$.CreatePanel(`DOTAParticleScenePanel`, container, "StreakParticle", {
			class: "MyStreakParticle",
			particleonly: "true",
			cameraOrigin: "-400 0 150",
			lookAt: "0 0 30",
			fov: "40",
			hittest: "false",
			particleName: portraitStreak[name][0],
		});
		//container.FindChildTraverse("StreakParticle").visible = true;
		container.FindChildTraverse("StreakBorder").style.opacity = "1";
		container.FindChildTraverse("StreakBorder").style.backgroundImage = portraitStreak[name][1];
		for (i = 0; i < activeHudEffects.length; i++) {
			if (activeHudEffects[i][0] == hero) {
				activeHudEffects[i][1] = name;
				updated = true;
			}
		}
		if (!updated) {
			activeHudEffects.push(new Array(hero, name));
		}
	}
}

/*function ReapplyPortraitEffect(params) {
    GameEvents.SendCustomGameEventToServer("unit_switched_check", {playerid : Players.GetLocalPlayer()});
}
function ReapplyPortraitEffectCallBack(params) {
    const portrait = $.GetContextPanel().GetParent().GetParent().GetParent().GetParent().FindChildTraverse('PortraitGroup');
    portrait.FindChildTraverse("PortraitStreakParticle").visible = false;
    portrait.FindChildTraverse("PortraitStreakParticleBorder").style.opacity = "0";
    for ( i=0; i<activeHudEffects.length; i++ ) {
        if (portrait.BHasClass(activeHudEffects[i][0])) {
            let name = activeHudEffects[i][1];
            portrait.BCreateChildren('<DOTAParticleScenePanel id="PortraitStreakParticle" particleonly="true" cameraOrigin="-300 0 150" lookAt="0 0 180" fov="50" hittest="false" particleName="' + portraitStreak[name][2] + '"/>');
            portrait.FindChildTraverse("PortraitStreakParticle").visible = true;
            portrait.FindChildTraverse("PortraitStreakParticleBorder").style.opacity = "1";
            portrait.FindChildTraverse("PortraitStreakParticleBorder").style.backgroundImage = portraitStreak[name][3];
        }
    }
}*/

function UpdatePortraitEffect() {
	const portrait = $.GetContextPanel()
		.GetParent()
		.GetParent()
		.GetParent()
		.GetParent()
		.FindChildTraverse("PortraitGroup");
	let iSelectedUnitID = Players.GetLocalPlayerPortraitUnit();
	if (iPreviousUnitID == iSelectedUnitID) {
		return;
	}
	iPreviousUnitID = iSelectedUnitID;
	UpdateCustomPortrait();
	if (
		iSelectedUnitID == Players.GetPlayerHeroEntityIndex(Game.GetLocalPlayerID()) ||
		Entities.IsRealHero(iSelectedUnitID)
	) {
		for (let i = 0; i < portrait.GetChildCount(); i++) {
			let hCurrentPanel = portrait.GetChild(i);
			if (hCurrentPanel && hCurrentPanel.BHasClass("MyPortraitStreakParticle")) {
				hCurrentPanel.DeleteAsync(0);
			}
		}

		//portrait.FindChildTraverse("PortraitStreakParticle").visible = false;
		portrait.FindChildTraverse("PortraitStreakParticleBorder").style.opacity = "0";
		for (i = 0; i < activeHudEffects.length; i++) {
			if (portrait.BHasClass(activeHudEffects[i][0])) {
				let name = activeHudEffects[i][1];
				//portrait.BCreateChildren('<DOTAParticleScenePanel id="PortraitStreakParticle" particleonly="true" cameraOrigin="-300 0 150" lookAt="0 0 180" fov="50" hittest="false" particleName="' + portraitStreak[name][2] + '"/>');

				for (let i = 0; i < portrait.GetChildCount(); i++) {
					let hCurrentPanel = portrait.GetChild(i);
					if (hCurrentPanel && hCurrentPanel.BHasClass("MyPortraitStreakParticle")) {
						hCurrentPanel.DeleteAsync(0);
					}
				}

				$.CreatePanel(`DOTAParticleScenePanel`, portrait, "PortraitStreakParticle", {
					class: "MyPortraitStreakParticle",
					particleonly: "true",
					cameraOrigin: "-300 0 150",
					lookAt: "0 0 180",
					fov: "50",
					hittest: "false",
					particleName: portraitStreak[name][2],
				});
				//portrait.FindChildTraverse("PortraitStreakParticle").visible = true;
				portrait.FindChildTraverse("PortraitStreakParticleBorder").style.opacity = "1";
				portrait.FindChildTraverse("PortraitStreakParticleBorder").style.backgroundImage =
					portraitStreak[name][3];
				break;
			}
		}
	} else {
		for (let i = 0; i < portrait.GetChildCount(); i++) {
			let hCurrentPanel = portrait.GetChild(i);
			if (hCurrentPanel && hCurrentPanel.BHasClass("MyPortraitStreakParticle")) {
				hCurrentPanel.DeleteAsync(0);
			}
		}
		//portrait.FindChildTraverse("PortraitStreakParticle").visible = false;
		portrait.FindChildTraverse("PortraitStreakParticleBorder").style.opacity = "0";
	}
}

function UnequipEffect(name) {
	GameEvents.SendCustomGameEventToServer("unequip_effect", { playerid: Players.GetLocalPlayer(), effectname: name });
	Game.EmitSound("ui_rollover_logo");
	if (portraitStreak[name] != null) {
		const container2 = $.GetContextPanel()
			.GetParent()
			.GetParent()
			.GetParent()
			.GetParent()
			.FindChildTraverse("PortraitGroup");
		if (container2) {
			for (let i = 0; i < container2.GetChildCount(); i++) {
				let hCurrentPanel = container2.GetChild(i);
				if (hCurrentPanel && hCurrentPanel.BHasClass("MyPortraitStreakParticle")) {
					hCurrentPanel.DeleteAsync(0);
				}
			}

			//container2.FindChildTraverse("PortraitStreakParticle").visible = false;
			container2.FindChildTraverse("PortraitStreakParticleBorder").style.opacity = "0";
		}
		activeHudEffects[name];
	}

	for (i = 0; i < activeHudEffects.length; i++) {
		if (activeHudEffects[i][1] == name) {
			activeHudEffects.splice(i, 1);
			break;
		}
	}
}

function RemoveGlobalEffect(params) {
	let name = params.name;
	let playerid = params.playerid;
	if (portraitStreak[name] != null) {
		const container = $.GetContextPanel()
			.GetParent()
			.GetParent()
			.GetParent()
			.GetParent()
			.FindChildTraverse("RadiantPlayer" + playerid);
		if (container) {
			for (let i = 0; i < container.GetChildCount(); i++) {
				let hCurrentPanel = container.GetChild(i);
				if (hCurrentPanel && hCurrentPanel.BHasClass("MyStreakParticle")) {
					hCurrentPanel.DeleteAsync(0);
				}
			}

			//container.FindChildTraverse("StreakParticle").visible = false;
			container.FindChildTraverse("StreakBorder").style.opacity = "0";
		}
	}
}

function SetUnequipEmblemButton(button, label, name) {
	equipButtonEvents[name] = GameEvents.Subscribe("effect_equipped", SetEffectUnequipButtonReady);
	button.SetPanelEvent("onactivate", () => {});
	button.SetHasClass("activated", false);
	button.SetHasClass("deactivated", true);
	label.text = "REMOVE";

	if (buttonSaver[name] == null) {
		buttonSaver[name] = new Array(button, label, name);
	}
}

function SetEffectUnequipButtonReady(button) {
	GameEvents.Unsubscribe(equipButtonEvents[button.name]);
	let name = button.name;
	let effectButton = buttonSaver[name];
	let parentPanelName = helper[name];

	effectButton[0].SetPanelEvent("onactivate", () => {
		UnequipEffect(name);
		SetEquipEffectButton(effectButton[0], effectButton[1], name);
		panelClaimed[parentPanelName] = false;
	});
	effectButton[0].SetHasClass("deactivated", false);
	effectButton[0].SetHasClass("reequip", false);
	effectButton[0].SetHasClass("unequip", true);
}

function SetEquipEffectButton(button, label, name) {
	unequipButtonEvents[name] = GameEvents.Subscribe("effect_unequipped", SetEffectEquipButtonReady);

	button.SetPanelEvent("onactivate", () => {});
	button.SetHasClass("unequip", false);
	button.SetHasClass("deactivated", true);
	label.text = "APPLY";
}
function SetEffectEquipButtonReady(button) {
	GameEvents.Unsubscribe(unequipButtonEvents[button.name]);
	let name = button.name;
	let effectButton = buttonSaver[name];
	let parentPanelName = helper[name];

	effectButton[0].SetPanelEvent("onactivate", () => {
		EquipEffect(name);
		SetUnequipEmblemButton(effectButton[0], effectButton[1], name);
		panelClaimed[parentPanelName] = true;
	});
	effectButton[0].SetHasClass("deactivated", false);
	effectButton[0].SetHasClass("reequip", false);
	effectButton[0].SetHasClass("activated", true);
}

//*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/

function CreateBattlepassRewardsList() {
	let localPlayerID = Game.GetLocalPlayerID();
	let localPlayerStats = CustomNetTables.GetTableValue("local_data", "localboard" + localPlayerID);
	let currentLevel = Math.floor(localPlayerStats.bp_points / 1000) + 1;

	for (i = 0; i < battlepass_rewards.length; i++) {
		AddBpReward(battlepass_rewards[i][0], battlepass_rewards[i][1], battlepass_rewards[i][2], currentLevel);
	}

	/*$("#TeleportHelpIcon").SetPanelEvent("onmouseover", () => {
		$.DispatchEvent(
			"DOTAShowTextTooltip",
			$("#TeleportHelpIcon"),
			"Moving or casting a spell won't cancel a teleport in progress. Applies only to Teleport Scrolls or Boots of Travel 3."
		);
	});
	$("#TeleportHelpIcon").SetPanelEvent("onmouseout", () => {
		$.DispatchEvent("DOTAHideTextTooltip");
	});

	$("#QuickCastHelpIcon").SetPanelEvent("onmouseover", () => {
		$.DispatchEvent(
			"DOTAShowTextTooltip",
			$("#QuickCastHelpIcon"),
			'Enable this if you use Quickcast on your <font color="tomato">first</font> inventory slot.'
		);
	});
	$("#QuickCastHelpIcon").SetPanelEvent("onmouseout", () => {
		$.DispatchEvent("DOTAHideTextTooltip");
	});

	$("#QuickCastHelpIcon2").SetPanelEvent("onmouseover", () => {
		$.DispatchEvent(
			"DOTAShowTextTooltip",
			$("#QuickCastHelpIcon"),
			'Enable this if you use Quickcast on your <font color="tomato">second</font> inventory slot.'
		);
	});
	$("#QuickCastHelpIcon2").SetPanelEvent("onmouseout", () => {
		$.DispatchEvent("DOTAHideTextTooltip");
	});*/
}

function AddBpReward(level, name, imageSrc, currentLevel) {
	if (Game.IsInToolsMode()) {currentLevel = 2000}
	let localPlayerStats = CustomNetTables.GetTableValue("local_data", "localboard" + Game.GetLocalPlayerID());

	let panel = $.CreatePanel("Panel", $("#BpRewardsContent"), "");
	panel.BLoadLayoutSnippet("BpReward");
	panel.SetDialogVariable("RewardName", name);
	panel.SetDialogVariable("RewardTier", "Level " + level);
	panel.FindChildTraverse("RewardImage").SetImage(imageSrc);

	let data_arrays = new Array();
	data_arrays["High Five"] = new Array(high_fives, "HighFiveButton", 5);
	data_arrays["T1 Fountain Heal"] = new Array(t1_fountain, "FountainButton", 6);
	data_arrays["T1 Teleport Effect"] = new Array(t1_teleport, "ThemeButton", 7);
	data_arrays["T1 Blink Effect"] = new Array(t1_blink, "ThemeButton", 8);
	data_arrays["Level Up Effect"] = new Array(level_up_fx, "ThemeButton", 9);
	data_arrays["T2 Fountain Heal"] = new Array(t2_fountain, "FountainButton", 10);
	data_arrays["T2 Teleport Effect"] = new Array(t2_teleport, "ThemeButton", 11);
	data_arrays["T2 Blink Effect"] = new Array(t2_blink, "ThemeButton", 12);
	data_arrays["Mekansm Effect"] = new Array(mekansm_fx, "MekansmButton", 13);
	data_arrays["Phase Boots"] = new Array(phase_fx, "LimitedThemeButton", 14);
	data_arrays["T3 Fountain Heal"] = new Array(t3_fountain, "FountainButton", 15);
	data_arrays["Maelstrom Effect"] = new Array(maelstrom_fx, "MaelstromButton", 16);
	data_arrays["T3 Teleport Effect"] = new Array(t3_teleport, "ThemeButton", 17);
	data_arrays["Shiva's Guard"] = new Array(shivas_fx, "ShivasButton", 18);
	data_arrays["Radiance Effect"] = new Array(radiance_fx, "LimitedThemeButton", 19);
	data_arrays["Attack Modifier"] = new Array(attack_fx, "AttackModButton", 20);
	data_arrays["Dagon Effect"] = new Array(dagon_fx, "DagonButton", 21);

	if (currentLevel >= level) {
		panel.FindChildTraverse("EnableReward").SetHasClass("deactivated", false);
		panel.FindChildTraverse("EnableReward").SetHasClass("activated", true);
		panel.FindChildTraverse("EnableReward").SetPanelEvent("onactivate", () => {
			EquipReward(name);
			SetUnequipRewardButton(
				panel.FindChildTraverse("EnableReward"),
				panel.FindChildTraverse("EnableRewardLabel"),
				name
			);
			rewardButtons[name] = new Array(
				panel.FindChildTraverse("EnableReward"),
				panel.FindChildTraverse("EnableRewardLabel")
			);
		});
	}

	if (data_arrays[name]) {
		let usedArray = data_arrays[name][0];
		let usedClass = data_arrays[name][1];
		let btId = data_arrays[name][2];
		let rLevel = usedArray[0][0];
		let rName = usedArray[0][1];
		let rImage = usedArray[0][2];

		if (currentLevel >= rLevel) {
			panel.FindChildTraverse("EnableReward").SetHasClass("deactivated", false);
			panel.FindChildTraverse("EnableReward").SetHasClass("activated", true);
			panel.FindChildTraverse("EnableRewardLabel").text = "APPLY";
			panel.FindChildTraverse("EnableReward").SetPanelEvent("onactivate", () => {
				EquipReward(rName);
				SetUnequipRewardButton(
					panel.FindChildTraverse("EnableReward"),
					panel.FindChildTraverse("EnableRewardLabel"),
					rName
				);
				rewardButtons[rName] = new Array(
					panel.FindChildTraverse("EnableReward"),
					panel.FindChildTraverse("EnableRewardLabel")
				);
				panelClaimed[name] = true;
			});
		} else {
			panel.FindChildTraverse("EnableReward").SetPanelEvent("onactivate", () => {});
			panel.FindChildTraverse("EnableReward").SetHasClass("activated", false);
			panel.FindChildTraverse("EnableReward").SetHasClass("deactivated", true);
			panel.FindChildTraverse("EnableReward").SetHasClass("reequip", false);
			panel.FindChildTraverse("EnableRewardLabel").text = "LOCKED";
		}
		panel.SetDialogVariable("RewardName", rName);
		panel.FindChildTraverse("RewardImage").SetImage(rImage);
		panel.SetDialogVariable("RewardTier", "Level " + rLevel);
		for (j = 0; j < usedArray.length; j++) {
			let currentRewardLevel = usedArray[j][0];
			let currentName = usedArray[j][1];
			let currentImage = usedArray[j][2];
			helper[currentName] = name;
			let rewardOption = $.CreatePanel("Panel", panel.FindChildTraverse("RewardOptions"), "RewardOption");
			rewardOption.BLoadLayoutSnippet("RewardOption");
			rewardOption.FindChildTraverse("ChooseReward").SetHasClass(usedClass + j, true);
			rewardOption.FindChildTraverse("ChooseReward").SetPanelEvent("onactivate", () => {
				panel.SetDialogVariable("RewardName", currentName);
				panel.FindChildTraverse("RewardImage").SetImage(currentImage);
				panel.SetDialogVariable("RewardTier", "Level " + currentRewardLevel);
				Game.EmitSound("ui_rollover_today");
				if (selectedXButton[btId] != null) {
					selectedXButton[btId].SetHasClass("RewardButtonSelected", false);
				}
				selectedXButton[btId] = rewardOption.FindChildTraverse("ChooseReward");
				rewardOption.FindChildTraverse("ChooseReward").SetHasClass("RewardButtonSelected", true);
				if (currentLevel >= currentRewardLevel) {
					panel.FindChildTraverse("EnableReward").SetHasClass("activated", true);
					panel.FindChildTraverse("EnableReward").SetHasClass("deactivated", false);
					panel.FindChildTraverse("EnableRewardLabel").text = "APPLY";
					panel.FindChildTraverse("EnableReward").SetPanelEvent("onactivate", () => {
						EquipReward(currentName);
						SetUnequipRewardButton(
							panel.FindChildTraverse("EnableReward"),
							panel.FindChildTraverse("EnableRewardLabel"),
							currentName
						);
						rewardButtons[name] = new Array(
							panel.FindChildTraverse("EnableReward"),
							panel.FindChildTraverse("EnableRewardLabel")
						);
						panelClaimed[name] = true;
					});
				} else {
					panel.FindChildTraverse("EnableReward").SetPanelEvent("onactivate", () => {});
					panel.FindChildTraverse("EnableReward").SetHasClass("activated", false);
					panel.FindChildTraverse("EnableReward").SetHasClass("deactivated", true);
					panel.FindChildTraverse("EnableReward").SetHasClass("reequip", false);
					panel.FindChildTraverse("EnableRewardLabel").text = "LOCKED";
				}

				if (panelClaimed[name] == true) {
					if (currentLevel >= currentRewardLevel) {
						panel.FindChildTraverse("EnableReward").SetHasClass("activated", true);
						panel.FindChildTraverse("EnableReward").SetHasClass("deactivated", false);
						panel.FindChildTraverse("EnableReward").SetHasClass("unequip", false);
						panel.FindChildTraverse("EnableReward").SetHasClass("reequip", true);
						panel.FindChildTraverse("EnableRewardLabel").text = "REAPPLY";
					} else {
						panel.FindChildTraverse("EnableReward").SetPanelEvent("onactivate", () => {});
						panel.FindChildTraverse("EnableReward").SetHasClass("activated", false);
						panel.FindChildTraverse("EnableReward").SetHasClass("deactivated", true);
						panel.FindChildTraverse("EnableReward").SetHasClass("reequip", false);
						panel.FindChildTraverse("EnableRewardLabel").text = "LOCKED";
					}
				}
			});
			if (j == 0) {
				selectedXButton[btId] = rewardOption.FindChildTraverse("ChooseReward");
				rewardOption.FindChildTraverse("ChooseReward").SetHasClass("RewardButtonSelected", true);
			}
		}
	}
}

function EquipReward(name) {
	GameEvents.SendCustomGameEventToServer("equip_reward", { playerid: Players.GetLocalPlayer(), rewardname: name });
	Game.EmitSound("BP.Equip.Pet");
}

function UnequipReward(name) {
	GameEvents.SendCustomGameEventToServer("unequip_reward", { playerid: Players.GetLocalPlayer(), rewardname: name });
	Game.EmitSound("ui_rollover_logo");
}

function SetUnequipRewardButton(button, label, name) {
	equipButtonEvents[name] = GameEvents.Subscribe("reward_equipped", SetRewardUnequipButtonReady);
	button.SetPanelEvent("onactivate", () => {});
	button.SetHasClass("activated", false);
	button.SetHasClass("deactivated", true);
	label.text = "REMOVE";

	if (buttonSaver[name] == null) {
		buttonSaver[name] = new Array(button, label, name);
	}
}

function SetRewardUnequipButtonReady(button) {
	GameEvents.Unsubscribe(equipButtonEvents[button.name]);
	let name = button.name;
	let rewardButton = buttonSaver[name];
	let parentPanelName = helper[name];
	rewardButton[0].SetPanelEvent("onactivate", () => {
		UnequipReward(name);
		SetEquipRewardButton(rewardButton[0], rewardButton[1], name);
		panelClaimed[parentPanelName] = false;
	});
	rewardButton[0].SetHasClass("deactivated", false);
	rewardButton[0].SetHasClass("reequip", false);
	rewardButton[0].SetHasClass("unequip", true);
}

function SetEquipRewardButton(button, label, name) {
	unequipButtonEvents[name] = GameEvents.Subscribe("reward_unequipped", SetRewardEquipButtonReady);

	button.SetPanelEvent("onactivate", () => {});
	button.SetHasClass("unequip", false);
	button.SetHasClass("deactivated", true);
	label.text = "APPLY";
}
function SetRewardEquipButtonReady(button) {
	GameEvents.Unsubscribe(unequipButtonEvents[button.name]);
	let name = button.name;
	let rewardButton = buttonSaver[name];
	let parentPanelName = helper[name];
	rewardButton[0].SetPanelEvent("onactivate", () => {
		EquipReward(name);
		SetUnequipRewardButton(rewardButton[0], rewardButton[1], name);
		panelClaimed[parentPanelName] = true;
	});
	rewardButton[0].SetHasClass("deactivated", false);
	rewardButton[0].SetHasClass("reequip", false);
	rewardButton[0].SetHasClass("activated", true);
}

//*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/

//CreateBattlepassArmoryList();
function CreateBattlepassArmoryList() {
	let localPlayerID = Game.GetLocalPlayerID();
	let localPlayerHeroName = Players.GetPlayerSelectedHero(localPlayerID);
	let image_url = "file://{resources}/images/custom_game/battlepass/armory/";
	let localPlayerStats = CustomNetTables.GetTableValue("local_data", "localboard" + localPlayerID);
	let currentLevel = Math.floor(localPlayerStats.bp_points / 1000) + 1;

	if (armory_content[localPlayerHeroName] != null) {
		for (i = 0; i < armory_content[localPlayerHeroName].length; i++) {
			let item_array = armory_content[localPlayerHeroName][i];
			let sStyle = item_array[7] || "0";
			AddBpArmoryItem(
				item_array[0],
				item_array[1],
				image_url + localPlayerHeroName + "/" + item_array[4],
				currentLevel,
				item_array[2],
				item_array[3],
				item_array[5],
				item_array[6],
				sStyle
			);
		}
	}
}

function AddBpArmoryItem(level, name, imageSrc, currentLevel, itemID, itemSlot, abilityname, vSlots, sStyle) {
	let localPlayerStats = CustomNetTables.GetTableValue("local_data", "localboard" + Game.GetLocalPlayerID());
	let bUnlocked = false;
	let panel = $.CreatePanel("Panel", $("#BpArmoryContent"), "");
	panel.BLoadLayoutSnippet("BpReward");
	panel.SetDialogVariable("RewardName", name);
	panel.FindChildTraverse("RewardImage").SetImage(imageSrc);
	panel.FindChildTraverse("EnableRewardLabel").text = "EQUIP";

	if (typeof level == "string") {
		panel.SetDialogVariable("RewardTier", level);
		panel.FindChildTraverse("RewardTier").style.color = tiers[level][1];
		if (tiers[level][0] <= tiers[localPlayerStats.donator][0]) {
			bUnlocked = true;
		}
	} else {
		panel.SetDialogVariable("RewardTier", "Level " + level);
		if (currentLevel >= level) {
			bUnlocked = true;
		}
	}

	if (bUnlocked) {
		panel.FindChildTraverse("EnableReward").SetHasClass("deactivated", false);
		panel.FindChildTraverse("EnableReward").SetHasClass("activated", true);
		panel.FindChildTraverse("EnableReward").SetPanelEvent("onactivate", () => {
			EquipArmoryItem(name, itemID, itemSlot, abilityname, vSlots, sStyle);
			SetUnequipArmoryItemButton(
				panel.FindChildTraverse("EnableReward"),
				panel.FindChildTraverse("EnableRewardLabel"),
				name,
				itemID,
				itemSlot,
				abilityname,
				vSlots,
				sStyle
			);
			rewardButtons[name] = new Array(
				panel.FindChildTraverse("EnableReward"),
				panel.FindChildTraverse("EnableRewardLabel")
			);
		});
	}
}

function EquipArmoryItem(name, ID, slot, abilityname, vSlots, sStyle) {
	GameEvents.SendCustomGameEventToServer("equip_armory_item", {
		playerid: Players.GetLocalPlayer(),
		rewardname: name,
		id: ID,
		slot: slot,
		abilityname: abilityname,
		slots: vSlots,
		style: sStyle,
	});
	$.Schedule(0.5, () => {
		GameEvents.SendEventClientSide("update_cosmetic_icon", {
			hero_id: Players.GetPlayerHeroEntityIndex(Game.GetLocalPlayerID()),
			ability: abilityname,
		});
	});
	Game.EmitSound("BP.Equip.Pet");
}

function UnequipArmoryItem(name, slot, abilityname, vSlots, sStyle) {
	GameEvents.SendCustomGameEventToServer("unequip_armory_item", {
		playerid: Players.GetLocalPlayer(),
		rewardname: name,
		slot: slot,
		abilityname: abilityname,
		slots: vSlots,
		style: sStyle,
	});
	$.Schedule(0.5, () => {
		GameEvents.SendEventClientSide("update_cosmetic_icon", {
			hero_id: Players.GetPlayerHeroEntityIndex(Game.GetLocalPlayerID()),
			ability: abilityname,
		});
	});
	Game.EmitSound("ui_rollover_logo");
}

function SetUnequipArmoryItemButton(button, label, name, id, slot, abilityname, vSlots, sStyle) {
	equipButtonEvents[name] = new Array(
		GameEvents.Subscribe("armory_item_equipped", SetArmoryItemUnequipButtonReady),
		id,
		slot,
		abilityname,
		vSlots,
		sStyle
	);
	button.SetPanelEvent("onactivate", () => {});
	button.SetHasClass("activated", false);
	button.SetHasClass("deactivated", true);
	label.text = "REMOVE";

	if (buttonSaver[name] == null) {
		buttonSaver[name] = new Array(button, label, name);
	}
}

function SetArmoryItemUnequipButtonReady(button) {
	GameEvents.Unsubscribe(equipButtonEvents[button.name][0]);
	let name = button.name;
	let id = equipButtonEvents[button.name][1];
	let slot = equipButtonEvents[button.name][2];
	let abilityname = equipButtonEvents[button.name][3];
	let vSlots = equipButtonEvents[button.name][4];
	let sStyle = equipButtonEvents[button.name][5];
	let rewardButton = buttonSaver[name];
	let parentPanelName = helper[name];
	rewardButton[0].SetPanelEvent("onactivate", () => {
		UnequipArmoryItem(name, slot, abilityname, vSlots, sStyle);
		SetEquipArmoryItemButton(rewardButton[0], rewardButton[1], name, id, slot, abilityname, vSlots, sStyle);
		panelClaimed[parentPanelName] = false;
	});
	rewardButton[0].SetHasClass("deactivated", false);
	rewardButton[0].SetHasClass("reequip", false);
	rewardButton[0].SetHasClass("unequip", true);
}

function SetEquipArmoryItemButton(button, label, name, id, slot, abilityname, vSlots, sStyle) {
	unequipButtonEvents[name] = new Array(
		GameEvents.Subscribe("armory_item_unequipped", SetArmoryItemEquipButtonReady),
		id,
		slot,
		abilityname,
		vSlots,
		sStyle
	);

	button.SetPanelEvent("onactivate", () => {});
	button.SetHasClass("unequip", false);
	button.SetHasClass("deactivated", true);
	label.text = "EQUIP";
}
function SetArmoryItemEquipButtonReady(button) {
	GameEvents.Unsubscribe(unequipButtonEvents[button.name][0]);
	let id = unequipButtonEvents[button.name][1];
	let slot = unequipButtonEvents[button.name][2];
	let abilityname = unequipButtonEvents[button.name][3];
	let vSlots = unequipButtonEvents[button.name][4];
	let sStyle = equipButtonEvents[button.name][5];
	let name = button.name;
	let rewardButton = buttonSaver[name];
	let parentPanelName = helper[name];
	rewardButton[0].SetPanelEvent("onactivate", () => {
		EquipArmoryItem(name, id, slot, abilityname, vSlots, sStyle);
		SetUnequipArmoryItemButton(rewardButton[0], rewardButton[1], name, id, slot, abilityname, vSlots, sStyle);
		panelClaimed[parentPanelName] = true;
	});
	rewardButton[0].SetHasClass("deactivated", false);
	rewardButton[0].SetHasClass("reequip", false);
	rewardButton[0].SetHasClass("activated", true);
}

//******************************************************************************************************//
//******************************************************************************************************//

function AddCosmeticAbility(nCosmeticID) { 
	if (cosmeticAbilities[nCosmeticID][0] == "CosmeticSettings") {
		//AddCosmeticSettings(nCosmeticID);
		return;
	}

	let parent = FindDotaHudElement("SecondaryAbilityContainer").GetChild(1);


	let slot = $("#" + cosmeticAbilities[nCosmeticID][0]);
	let abilityName = cosmeticAbilities[nCosmeticID][1];
	let image_path = cosmeticAbilities[nCosmeticID][2];

	if (slot.FindChildTraverse("Image")) {
		let nKeyID = nCosmeticID == 0 ? 94 : 95;
		let sKey = Game.GetKeybindForInventorySlot(nCosmeticID) == "" ? Game.GetKeybindForCommand(nKeyID) : Game.GetKeybindForInventorySlot(nCosmeticID);

		let a = $("#" + cosmeticAbilities[nCosmeticID][3])
		if (a != undefined) a.text = "CTRL+" + sKey;
		else parent.FindChildTraverse(cosmeticAbilities[nCosmeticID][3]).text = "CTRL+" + sKey;
		
		return;
	}

	let image = $.CreatePanel("Image", slot, "Image" + nCosmeticID);

	image.SetImage(image_path);

	let panel = image;

	image.AddClass("SlotsMargin" + nCosmeticID); 
	image.AddClass("CosmeticButton");

	let nKeyID = nCosmeticID == 0 ? 94 : 95;
	let sKey = Game.GetKeybindForInventorySlot(nCosmeticID) == "" ? Game.GetKeybindForCommand(nKeyID) : Game.GetKeybindForInventorySlot(nCosmeticID);

	let b = $("#" + cosmeticAbilities[nCosmeticID][3])

	if (b != undefined) b.text = "CTRL+" + sKey;
	else parent.FindChildTraverse(cosmeticAbilities[nCosmeticID][3]).text = "CTRL+" + sKey;

	let cooldown = $.CreatePanel("Panel", image, "Cooldown" + nCosmeticID);
	cooldown.AddClass("Cooldown");

	let cooldownEffect = $.CreatePanel("Panel", cooldown, "CooldownEffect" + nCosmeticID);
	cooldownEffect.AddClass("CooldownEffect");
	cooldownEffect.style["opacity-mask"] = "url( '" + image_path + "' )";

	let cooldownCountdown = $.CreatePanel("Label", cooldown, "CooldownCountdown" + nCosmeticID);
	cooldownCountdown.AddClass("CooldownCountdown");

	image.SetPanelEvent("onactivate", function () {
		if (Entities.IsControllableByPlayer(Players.GetLocalPlayerPortraitUnit(), Players.GetLocalPlayer())) {
			GameEvents.SendCustomGameEventToServer(cosmeticAbilities[nCosmeticID][4], {
				playerid: Players.GetLocalPlayer(),
			});
		}
	});

	image.SetPanelEvent("onmouseover", function () {
		$.DispatchEvent("DOTAShowAbilityTooltip", panel, abilityName);
	});
	image.SetPanelEvent("onmouseout", function () {
		$.DispatchEvent("DOTAHideAbilityTooltip", panel);
	});

	for (let i = 0; i < parent.GetChildCount(); i++) {
        if (parent.GetChild(i).id == ("Image" + nCosmeticID)) parent.GetChild(i).DeleteAsync(0);
    }

	$("#" + cosmeticAbilities[nCosmeticID][3]).SetParent(image);
	image.SetParent(FindDotaHudElement("SecondaryAbilityContainer").GetChild(1));
}

function AddCosmeticSettings(nCosmeticID) {
	let nAbilityCount = AbilityLayout();
	let hSlot = $("#CosmeticSettings");
	let image_path = cosmeticAbilities[nCosmeticID][2];

	let image = $.CreatePanel("Image", hSlot, "Image");
	image.SetImage(image_path);

	hSlot.AddClass("SlotsMargin" + nAbilityCount);
	
	image.SetPanelEvent("onmouseover", function () {
		$.DispatchEvent("DOTAShowTextTooltip", hSlot, "Spray Settings");
	});
	
	image.SetPanelEvent("onmouseout", function () {
		$.DispatchEvent("DOTAHideTextTooltip", hSlot);
	});

	image.SetPanelEvent("onactivate", function () {
		ToggleSpraySettings();
	});

	hSlot.style.visibility = "visible";
}

function Update() {
	UpdateHighFive();
	UpdateAltModifiers();
	UpdatePortraitEffect();
	UpdateScoreboard();

	$.Schedule(1 / 60, Update);
}

function UpdateCustomPortrait() {
	let hPortrait = FindDotaHudElement("stats_container").GetParent().FindChildTraverse("CustomPortraitHolder");
	let hClicker = FindDotaHudElement("stats_container").GetParent().FindChildTraverse("CustomPortraitClicker");
	let hOriginalPortrait = GetDotaHud("PortraitContainer").FindChildTraverse("portraitHUD");

	if (!hPortrait) return;

	if (Players.GetLocalPlayerPortraitUnit() != Players.GetPlayerHeroEntityIndex(Game.GetLocalPlayerID())) {
		hPortrait.style.visibility = "collapse";
		hClicker.style.visibility = "collapse";
		hOriginalPortrait.style.visibility = "visible";
	} else {
		hPortrait.style.visibility = "visible";
		hClicker.style.visibility = "visible";
		hOriginalPortrait.style.visibility = "collapse";
	}
}

function UpdateHighFive() {
	for (let i = 0; i < cosmeticAbilities.length; i++) {
		let abilityName = cosmeticAbilities[i][1];
		let currentUnit = Players.GetLocalPlayerPortraitUnit();

		if (
			Entities.IsControllableByPlayer(currentUnit, Players.GetLocalPlayer()) &&
			!Entities.IsIllusion(currentUnit) &&
			Entities.IsRealHero(currentUnit)
		) {
			$("#" + cosmeticAbilities[i][0]).style.visibility = "visible";
		} else {
			$("#" + cosmeticAbilities[i][0]).style.visibility = "collapse";
		}

		let parent = FindDotaHudElement("SecondaryAbilityContainer").GetChild(1);

		let ability = Entities.GetAbilityByName(Players.GetLocalPlayerPortraitUnit(), abilityName);
		let remaining = Abilities.GetCooldownTimeRemaining(ability);
		let progress = (remaining / Abilities.GetCooldownLength(ability)) * -360;
		let cooldown = parent.FindChildTraverse("Cooldown" + i);
		let cooldownEffect = parent.FindChildTraverse("CooldownEffect" + i);
		let cooldownCountdown = parent.FindChildTraverse("CooldownCountdown" + i);


		if (cooldown == undefined) return;

		if (!Abilities.IsCooldownReady(ability)) {
			cooldown.style.visibility = "visible";
			cooldownEffect.style.clip = "radial( 50% 75%, 0deg, " + progress + "deg )";
			cooldownCountdown.text = Math.ceil(remaining);
		} else {
			cooldown.style.visibility = "collapse";
		}
	}
}

function UpdateAltModifiers() {
	let parent = FindDotaHudElement("SecondaryAbilityContainer").GetChild(1);
	let a = parent.FindChildTraverse("hfHotKey");
	let b = parent.FindChildTraverse("sprayHotKey");

	if (a == undefined || b == undefined) return;

	if (GameUI.IsAltDown()) {
		parent.FindChildTraverse("hfHotKey").style.opacity = "1";
		parent.FindChildTraverse("sprayHotKey").style.opacity = "1";
		ShowTipPanel();
	} else {
		parent.FindChildTraverse("hfHotKey").style.opacity = "0";
		parent.FindChildTraverse("sprayHotKey").style.opacity = "0";
		HideTipPanel();
	}
}

function UpdateScoreboard() {
	let hScoreboard = FindDotaHudElement("scoreboard");

	if (hScoreboard) {
		if (hScoreboard.BHasClass("ScoreboardClosed")) {
			$("#ScoreboardTipPanel").style.visibility = "collapse";
		} else {
			$("#ScoreboardTipPanel").style.visibility = "visible";
		}

		if (!bTippingAvailable && bScoreTipping && FindDotaHudElement("Background")) {
			for (let nID = 0; nID < 5; nID++) {
				if (Players.IsValidPlayerID(nID) && nID != Game.GetLocalPlayerID()) {
					let hScoreButton = $("#ScoreTipButton" + nID);

					if (hScoreButton) {
						if (!hScoreButton.BHasClass("GrayedTip")) hScoreButton.AddClass("GrayedTip");

						hScoreButton.SetPanelEvent("onactivate", () => {});
					}
				}
			}
		}
	}
}

let bTipPanelOn = false;

function ShowTipPanel() {
	if (bTipPanelOn) return;
	bTipPanelOn = true;

	$("#BPButton").style.opacity = "0.1";

	let hPanel = $("#TipPanel");
	hPanel.style.transitionDuration = "0s";
	hPanel.style.transform = "translateY(-30px)";
	hPanel.style.opacity = "0";
	hPanel.style.visibility = "visible";
	hPanel.style.transitionDuration = "0.15s";
	hPanel.style.transform = "none";
	hPanel.style.opacity = "1";
}

function HideTipPanel() {
	if (!bTipPanelOn) return;
	bTipPanelOn = false;

	let hPanel = $("#TipPanel");
	hPanel.style.opacity = "0";
	hPanel.style.transform = "translateY(-30px)";

	$.Schedule(0.15, () => {
		$("#TipPanel").style.visibility = "collapse";
		$("#BPButton").style.opacity = "1";
	});
}
//LoadPatreonButton()
function LoadPatreonButton() {
	const hContainer = FindDotaHudElement("ButtonBar");
	/*let hStats = CustomNetTables.GetTableValue("local_data", "localboard" + Game.GetLocalPlayerID());
	let bSupporter = hStats.donator == "Free";
	let sString = bSupporter
		? "Support the game and enjoy Patreon's perks!"
		: '<font color="#ffa1f4">Thank you for your support ♥!</font><br><br>&#9;&#160;&#160;&#160;&#160;&#160;Status: <font color="' +
		  tiers[hStats.donator][1] +
		  '">' +
		  hStats.donator +
		  "</font>";*/
	let sString = "Help me continue working on this game :)"

	if (hContainer) {
		let hPatreonButton = hContainer.FindChild("JoinPatreon") || $.CreatePanel("Button", hContainer, "JoinPatreon");

		hPatreonButton.style.backgroundImage = `url('file://{images}/custom_game/kofi.png')`;
		hPatreonButton.style.backgroundSize = "100% 80%";
		hPatreonButton.style.backgroundRepeat = "no-repeat";
		hPatreonButton.style.width = "200px"

		hPatreonButton.SetPanelEvent("onactivate", () => {
			$.DispatchEvent("ExternalBrowserGoToURL", "https://ko-fi.com/DotaHordeMode");
		});

		hPatreonButton.SetPanelEvent("onmouseover", () => {
			$.DispatchEvent("DOTAShowTextTooltip", hPatreonButton, sString);
		});

		hPatreonButton.SetPanelEvent("onmouseout", () => {
			$.DispatchEvent("DOTAHideTextTooltip");
		});
	}
}

function HidePatreonSection() {
	let hPlayerInfo = CustomNetTables.GetTableValue("local_data", "localboard" + Game.GetLocalPlayerID());

	if (hPlayerInfo == undefined) {
		$.Schedule(0.1, HidePatreonSection);
		return;
	}

	if (hPlayerInfo.donator == "Free") {
		const hButton = $("#BpWindowNavBar");

		if (hButton) hButton.style.visibility = "collapse";
	}
}

function LoadDiscordButton() {
	const hContainer = FindDotaHudElement("ButtonBar");

	if (hContainer) {
		let hDiscordButton = hContainer.FindChild("JoinDiscord") || $.CreatePanel("Button", hContainer, "JoinDiscord");

		hDiscordButton.style.backgroundImage = `url('file://{images}/custom_game/discord.png')`;
		hDiscordButton.style.backgroundSize = "100% 100%";

		hDiscordButton.SetPanelEvent("onactivate", () => {
			$.DispatchEvent("ExternalBrowserGoToURL", "https://discord.com/invite/WppZJ4n34p");
		});

		hDiscordButton.SetPanelEvent("onmouseover", () => {
			$.DispatchEvent("DOTAShowTextTooltip", hDiscordButton, "Come chat with the community on Discord!");
		});

		hDiscordButton.SetPanelEvent("onmouseout", () => {
			$.DispatchEvent("DOTAHideTextTooltip");
		});
	}
}

function LoadWikiButton() {
	const hContainer = FindDotaHudElement("ButtonBar");

	if (hContainer) {
		let hDiscordButton = hContainer.FindChild("Wiki") || $.CreatePanel("Button", hContainer, "Wiki");

		hDiscordButton.style.backgroundImage = `url('file://{images}/custom_game/battlepass/information.png')`;
		hDiscordButton.style.backgroundSize = "100% 100%";

		hDiscordButton.SetPanelEvent("onactivate", () => {
			$.DispatchEvent("ExternalBrowserGoToURL", "https://hordewiki.pages.dev/");
		});

		hDiscordButton.SetPanelEvent("onmouseover", () => {
			$.DispatchEvent("DOTAShowTextTooltip", hDiscordButton, "Need more information? Check the Wiki!");
		});

		hDiscordButton.SetPanelEvent("onmouseout", () => {
			$.DispatchEvent("DOTAHideTextTooltip");
		});
	}
}

function FixHud() {
	FindDotaHudElement("TopBarRadiantTeamContainer").FindChild("TopBarRadiantTeam").GetChild(0).style.horizontalAlign =
		"right";
	FindDotaHudElement("TopBarRadiantTeamContainer").FindChild("TopBarRadiantTeam").GetChild(0).style.width = "340px";
	FindDotaHudElement("BuffContainer").FindChild("buffs").style.marginBottom = "195px";
	FindDotaHudElement("BuffContainer").FindChild("debuffs").style.marginBottom = "195px";
	FindDotaHudElement("stats_tooltip_region").style.width = "100%"
}

function AbilityLayout() {
	let slotsMg = new Array();
	slotsMg["npc_dota_hero_accursed_demon"] = 5;
	slotsMg["npc_dota_hero_beastmaster"] = 5;
	slotsMg["npc_dota_hero_ceres"] = 5;
	slotsMg["npc_dota_hero_dark_willow"] = 5;
	slotsMg["npc_dota_hero_earth_spirit"] = 5;
	slotsMg["npc_dota_hero_ember_spirit"] = 5;
	slotsMg["npc_dota_hero_merlin"] = 5;
	slotsMg["npc_dota_hero_undead_bandit"] = 5;
	slotsMg["npc_dota_hero_phoenix"] = 5;
	slotsMg["npc_dota_hero_puck"] = 5;
	slotsMg["npc_dota_hero_shadow_demon"] = 5;
	slotsMg["npc_dota_hero_spectre"] = 5;
	slotsMg["npc_dota_hero_templar_assassin"] = 5;
	slotsMg["npc_dota_hero_treant"] = "Treant"; //WeirdChamp
	slotsMg["npc_dota_hero_troll_warlord"] = 5;
	slotsMg["npc_dota_hero_visage"] = 5;
	slotsMg["npc_dota_hero_zuus"] = 5;
	slotsMg["npc_dota_hero_nevermore"] = 6;
	slotsMg["npc_dota_hero_invoker"] = 6;
	slotsMg["npc_dota_hero_doom_bringer"] = 6;
	slotsMg["npc_dota_hero_monkey_king"] = 6;
	slotsMg["npc_dota_hero_morphling"] = 6;
	slotsMg["npc_dota_hero_techies"] = 6;
	slotsMg["npc_dota_hero_rubick"] = 6;
	let hero = Players.GetPlayerSelectedHero(Game.GetLocalPlayerID());
	if (slotsMg[hero] != null) {
		return slotsMg[hero];
	}
	return 4;
}
//******************************************************************************************************//
//******************************************************************************************************//

function UpdateHeroImage(params) {
	let sNewIcon = params.icon;
	let nID = params.playerid;

	let hSlot = FindDotaHudElement("TopBarRadiantPlayersContainer")
		.GetChild(nID)
		.FindChildTraverse("SlantedContainerPanel")
		.FindChildTraverse("HeroImage");

	hSlot.SetImage("file://{images}/heroes/" + sNewIcon + ".png");
}

function AddTipButton() {
	let nHeight = Game.GetScreenHeight();
	let localPlayerStats = CustomNetTables.GetTableValue("local_data", "localboard" + Game.GetLocalPlayerID());
	nTipsRemaining = localPlayerStats["tips"];

	for (let nID = 0; nID < 5; nID++) {
		if (Players.IsValidPlayerID(nID)) {
			if (nID != Game.GetLocalPlayerID()) {
				let hElement = FindDotaHudElement("RadiantPlayer" + nID);
				let nMargin = hElement.GetPositionWithinWindow().x;
				if (nMargin == Infinity) nMargin = 0;
				nMargin = 8 + (nMargin * 1080) / nHeight;

				let hButton = $.CreatePanel("Panel", $("#TipPanel"), "TipButton" + nID);
				hButton.style.marginLeft = nMargin + "px";
				hButton.AddClass("TipButton");

				let hIcon = $.CreatePanel("Panel", hButton, "");
				hIcon.AddClass("TipIcon");

				let hLabel = $.CreatePanel("Label", hButton, "");
				hLabel.AddClass("TipLabel");
				hLabel.text = $.Localize("#DOTA_Scoreboard_Tip").toUpperCase();

				if (nTipsRemaining > 0) {
					hButton.SetPanelEvent("onactivate", () => {
						TipPlayer(nID);
						TipCooldown(nTipCooldown);
					});
				} else {
					hButton.SetPanelEvent("onactivate", () => {});
					hButton.AddClass("GrayedTip");
				}
			}
		}
	}

	FixScoreboard();
}

function FixScoreboard() {
	let hScoreboard = FindDotaHudElement("Background");
	let nPlayers = 0;

	if (!hScoreboard) {
		$.Schedule(1 / 60, FixScoreboard);
		return;
	}

	hScoreboard.style.width = "902px";
	hScoreboard.style.height = "430px";
	hScoreboard.FindChildTraverse("DireHeader").style.visibility = "collapse";
	hScoreboard.FindChildTraverse("DireTeamContainer").style.visibility = "collapse";
	hScoreboard.FindChildTraverse("RadiantTeamContainer").style.width = "892px";
	hScoreboard.FindChildTraverse("RadiantHeader").FindChildrenWithClassTraverse("TippingColumn")[0].style.visibility =
		"visible";

	for (let nID = 0; nID < 5; nID++) {
		if (Players.IsValidPlayerID(nID)) {
			nPlayers++;
		}
	}

	if (nPlayers < 2) return;

	for (let nID = 0; nID < 5; nID++) {
		if (Players.IsValidPlayerID(nID)) {
			AddTipButtonToScoreboard(nID);
		}
	}
}

function AddTipButtonToScoreboard(nID) {
	let hPlayerRow = FindDotaHudElement("Background").FindChildTraverse("RadiantTeamContainer").GetChild(nID);

	if (!hPlayerRow) {
		$.Schedule(0.5, () => {
			AddTipButtonToScoreboard(nID);
		});
		return;
	}

	let localPlayerStats = CustomNetTables.GetTableValue("local_data", "localboard" + Game.GetLocalPlayerID());
	nTipsRemaining = localPlayerStats["tips"];

	hPlayerRow.style.width = "938px";

	let hTipControls = hPlayerRow.FindChildTraverse("TipControls");
	hTipControls.style.visibility = "visible";
	hTipControls.FindChildTraverse("TipsAvailable").style.visibility = "collapse";
	hTipControls.FindChildTraverse("TipsCooldown").style.visibility = "collapse";
	hTipControls.FindChildTraverse("TipButton").style.visibility = "collapse";

	if (nID == Game.GetLocalPlayerID()) {
		let hLabel = $.CreatePanel("Label", $("#ScoreboardTipPanel"), "ScoreTipsRemaining");
		hLabel.text = nTipsRemaining + " Available";
		hLabel.AddClass("TipsAvailableScore");

		hLabel.SetParent(hTipControls);
	} else {
		let hButton = $.CreatePanel("Panel", $("#ScoreboardTipPanel"), "ScoreTipButton" + nID);
		hButton.AddClass("TipButtonScore");

		let hIcon = $.CreatePanel("Panel", hButton, "");
		hIcon.AddClass("TipIcon");

		let hLabel = $.CreatePanel("Label", hButton, "");
		hLabel.AddClass("TipLabel");
		hLabel.text = $.Localize("#DOTA_Scoreboard_Tip").toUpperCase();

		if (nTipsRemaining > 0) {
			hButton.SetPanelEvent("onactivate", () => {
				TipPlayer(nID);
				TipCooldown(nTipCooldown);
			});
		} else {
			hButton.SetPanelEvent("onactivate", () => {});
			hButton.AddClass("GrayedTip");
		}

		hButton.SetParent(hTipControls);
	}
}

function TipCooldown(nTimeLeft) {
	let nID = Game.GetLocalPlayerID();
	let hPlayerRow = FindDotaHudElement("Background").FindChildTraverse("RadiantTeamContainer").GetChild(nID);
	let hTipLabel = hPlayerRow && hPlayerRow.FindChildTraverse("ScoreTipsRemaining");
	if (nTimeLeft <= 0) {
		let localPlayerStats = CustomNetTables.GetTableValue("local_data", "localboard" + Game.GetLocalPlayerID());
		nTipsRemaining = localPlayerStats["tips"];

		if (nTipsRemaining > 0) {
			ActivateTipButtons();
		}

		if (hTipLabel) {
			hTipLabel.text = nTipsRemaining + " AVAILABLE";
		}
		return;
	}

	if (hTipLabel) {
		hTipLabel.text = nTimeLeft + "s COOLDOWN";
	}

	DisableTipButtons();

	$.Schedule(1, () => {
		TipCooldown(--nTimeLeft);
	});
}

function ActivateTipButtons() {
	bTippingAvailable = true;

	for (let nID = 0; nID < 5; nID++) {
		if (Players.IsValidPlayerID(nID) && nID != Game.GetLocalPlayerID()) {
			let hButton = $("#TipButton" + nID);
			hButton.SetHasClass("GrayedTip", false);

			hButton.SetPanelEvent("onactivate", () => {
				TipPlayer(nID);
				TipCooldown(nTipCooldown);
			});

			let hPlayerRow = FindDotaHudElement("Background").FindChildTraverse("RadiantTeamContainer").GetChild(nID);
			if (hPlayerRow) {
				hButton = hPlayerRow.FindChildTraverse("TipControls").FindChildTraverse("ScoreTipButton" + nID);
				hButton.SetHasClass("GrayedTip", false);

				hButton.SetPanelEvent("onactivate", () => {
					TipPlayer(nID);
					TipCooldown(nTipCooldown);
				});
			}
		}
	}
}

function DisableTipButtons() {
	if (!bTippingAvailable) return;
	bTippingAvailable = false;

	for (let nID = 0; nID < 5; nID++) {
		if (Players.IsValidPlayerID(nID) && nID != Game.GetLocalPlayerID()) {
			let hButton = $("#TipButton" + nID);
			if (!hButton.BHasClass("GrayedTip")) hButton.AddClass("GrayedTip");

			hButton.SetPanelEvent("onactivate", () => {});
		}
	}

	for (let nID = 0; nID < 5; nID++) {
		if (Players.IsValidPlayerID(nID) && nID != Game.GetLocalPlayerID()) {
			let hPlayerRow = FindDotaHudElement("Background").FindChildTraverse("RadiantTeamContainer").GetChild(nID);
			let hButton =
				hPlayerRow && hPlayerRow.FindChildTraverse("TipControls").FindChildTraverse("ScoreTipButton" + nID);
			if (hButton) {
				if (!hButton.BHasClass("GrayedTip")) hButton.AddClass("GrayedTip");

				hButton.SetPanelEvent("onactivate", () => {});
			}
		}
	}
}

function TipPlayer(nID) {
	GameEvents.SendCustomGameEventToServer("player_tipped", { tipper: Game.GetLocalPlayerID(), target: nID });
}

function DisplayTip(params) {
	Game.EmitSound("General.Coins");

	let hParentContainer = $("#TipDisplayPanel");

	let hTip = $.CreatePanel("Panel", hParentContainer, "");
	hTip.BLoadLayoutSnippet("TippedPanel");

	hTip.FindChildTraverse("TippingHero").SetImage("file://{images}/heroes/" + Players.GetPlayerSelectedHero(params.tipper) + ".png");
	hTip.SetDialogVariable("TippingHero", Players.GetPlayerName(params.tipper));
	hTip.FindChildTraverse("TippingHeroName").style.color = color_table[Players.GetPlayerColor(params.tipper)];

	hTip.FindChildTraverse("TippedHero").SetImage("file://{images}/heroes/" + Players.GetPlayerSelectedHero(params.target) + ".png");
	hTip.SetDialogVariable("TippedHero", Players.GetPlayerName(params.target));
	hTip.FindChildTraverse("TippedHeroName").style.color = color_table[Players.GetPlayerColor(params.target)];

	hTip.style.transform = "none";
	hTip.style.opacity = 1;

	$.Schedule(7, function () {
		hTip.style.transitionDuration = ".3s";
		if (Game.IsHUDFlipped()) hTip.style.transform = "translateX(-300px)";
		else hTip.style.transform = "translateX(300px)";
		hTip.style.opacity = 0;
		hTip.DeleteAsync(0.5);
	});
}

function LoadCustomPortrait(params) {
	let nEconID = params.econ;

	let hOriginalPortrait = GetDotaHud("PortraitContainer").FindChildTraverse("portraitHUD");
	hOriginalPortrait.style.visibility = "collapse";

	let hOld = $("#CustomPortraitPanel").FindChildTraverse("CustomPortraitHolder");
	if (hOld) hOld.DeleteAsync(0);

	let hOld2 = FindDotaHudElement("stats_container").GetParent().FindChildTraverse("CustomPortraitHolder");
	if (hOld2) hOld2.DeleteAsync(0);

	let hOldClicker = FindDotaHudElement("stats_container").GetParent().FindChildTraverse("CustomPortraitClicker");
	if (hOldClicker) hOldClicker.DeleteAsync(0);
	
	let hPortrait = $.CreatePanel(`DOTAUIEconSetPreview`, $("#CustomPortraitPanel"), "CustomPortraitHolder", {
		style: "width: 350px;height:700px;",
		itemdef: nEconID,
		hittest: false,
		hittestchildren: false,
		onactivate: "Players.PlayerPortraitClicked("+ Game.GetLocalPlayerID() +", "+GameUI.IsControlDown()+", "+GameUI.IsAltDown()+" )",
	});

	hPortrait.SetParent(FindDotaHudElement("stats_container").GetParent());
	hPortrait.GetChild(0).style.transform = "translateY(10px)";

	hPortrait.style.transform = "translateY(80px)";
	hPortrait.style.marginLeft = "-40px";

	$.CreatePanel(`Panel`, hPortrait.GetParent(), "CustomPortraitClicker", {
		style: "width: 120px;height:150px;margin-left:50px;margin-top:100px;",
		onactivate: "Players.PlayerPortraitClicked("+ Game.GetLocalPlayerID() +", "+GameUI.IsControlDown()+", "+GameUI.IsAltDown()+" )",
	});

	if (Entities.GetUnitName(Players.GetPlayerHeroEntityIndex(Players.GetLocalPlayer())) == "npc_dota_hero_ceres") {
		hPortrait.style.width = "420px";
		hPortrait.style.marginLeft = "-100px";
	}
}
/*
test()
function test() {
	let sRandomString = Math.random().toString(36).substr(2, 5);
    // ChatWheel
    Game.AddCommand("+"+ sRandomString, testcast, '', 0);
    Game.AddCommand("-"+ sRandomString, testcast2, '', 0);

    Game.CreateCustomKeyBind("4", "+"+sRandomString);
}

function testcast() {
	print("+")

	let hIndex = Players.GetLocalPlayerPortraitUnit();
	let itemAbility = Entities.GetItemInSlot(hIndex, 0);
	Abilities.ExecuteAbility(itemAbility, hIndex, true);
}

function testcast2() {
	print("-")

	let hIndex = Players.GetLocalPlayerPortraitUnit();
	let itemAbility = Entities.GetItemInSlot(hIndex, 0);
	CastItem(itemAbility, hIndex)
}
huh()
function huh(){
	for (let i = 0;i<200;i++)
		print(Game.GetKeybindForCommand(i));
}*/