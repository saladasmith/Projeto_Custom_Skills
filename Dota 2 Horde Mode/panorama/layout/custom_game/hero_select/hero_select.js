"use strict";
//------------------------------------------------------------------------------------------//
let hPatreonTiers = new Array();
hPatreonTiers["Free"] = new Array(0, "gold");
hPatreonTiers["Exalted"] = new Array(1, "#bf009a");
hPatreonTiers["Arcane"] = new Array(2, "#9486d9");
hPatreonTiers["Hallowed"] = new Array(3, "#a74abd");
let bIsFreeHeroes = false;

let bInUse = false;
let nCurrentID = 0;
let nConnectionAttempts = 20;

//Name - AbilityCount - Abilities Array ID - EconID - NPC Name -- Pick Sound -- Required Patreon Tier -- Private IDs for player
let vCustomHeroes = new Array();
vCustomHeroes[0] = new Array(
	"Wrathsfury",
	5,
	0,
	"agility",
	"807",
	"npc_dota_hero_ceres",
	"Ceres.ExplosiveBulletsReload",
	"Free",
	new Array("76561198129950140", "76561198052428500")
);
vCustomHeroes[1] = new Array(
	"Accursed Demon",
	5,
	0,
	"agility",
	"21397",
	"npc_dota_hero_accursed_demon",
	"AccursedDemon.Picked",
	"Arcane"
);
vCustomHeroes[2] = new Array("Merlin", 5, 0, "intelligence", "21507", "npc_dota_hero_merlin", "Merlin.Picked", "Arcane");
vCustomHeroes[3] = new Array("Undead Bandit", 5, 0, "strength", "21486", "npc_dota_hero_undead_bandit", "UndeadBandit.Picked", "Arcane");

//------------------------------------------------------------------------------------------//

let vCustomHeroAbilities = new Array();
vCustomHeroAbilities[0] = new Array(
	"ceres_machine_gun",
	"ceres_headshot",
	"ceres_lucky_shot",
	"ceres_gunslinger",
	"ceres_combat_proficiency",
	"ceres_explosive_bullets",
	124
);
vCustomHeroAbilities[1] = new Array(
	"accursed_demon_dark_prominence",
	"accursed_demon_dies_irae",
	"accursed_demon_hellblaze",
	"accursed_demon_trillion_dark",
	"accursed_demon_demon_edge",
	"accursed_demon_assault_mode",
	130
);
vCustomHeroAbilities[2] = new Array(
	"merlin_light_of_annihilation",
	"merlin_purgatory_orb",
	"merlin_absolute_cancel",
	"merlin_infinity",
	"merlin_mystic_field",
	131
);

vCustomHeroAbilities[3] = new Array(
	"undead_bandit_assault_hunt",
	"undead_bandit_zero_sign",
	"undead_bandit_banishing_kill",
	"undead_bandit_profaned_flame",
	"undead_bandit_snatch",
	132
);

//------------------------------------------------------------------------------------------//

let vAlreadyPicked = new Array();
vAlreadyPicked["npc_dota_hero_ceres"] = false;
vAlreadyPicked["npc_dota_hero_accursed_demon"] = false;
vAlreadyPicked["npc_dota_hero_merlin"] = false;
vAlreadyPicked["npc_dota_hero_undead_bandit"] = false;

//------------------------------------------------------------------------------------------//

function CheckGlobalSettings() {
    let hSettings = CustomNetTables.GetTableValue("server_data", "global_settings");

    if (hSettings != null && hSettings["free_heroes"]) {
        bIsFreeHeroes = hSettings["free_heroes"];
    }
}

//------------------------------------------------------------------------------------------//

function OnPickScreen() {
	CheckGlobalSettings();
	let colors = {
		Easy: "#5ebd51",
		Medium: "#dbde54",
		Hard: "#ff7e22",
		Ultra: "#ff2222",
	};

	const data = CustomNetTables.GetTableValue("horde_game", "difficulty");
	$("#DifficultyInfo").text = data.name;
	$("#DifficultyInfo").style.color = colors[data.name];
	$.Schedule(1.5, function () {
		let hPanel = $("#DifficultyInfo");
		let sInfo = $.Localize("#" + data.name + "Select");
		hPanel.SetPanelEvent("onmouseover", () => {
			$.DispatchEvent("DOTAShowTextTooltip", hPanel, sInfo);
		});
		hPanel.SetPanelEvent("onmouseout", () => {
			$.DispatchEvent("DOTAHideTextTooltip");
		});
		hPanel.style.visibility = "visible";
		hPanel.style.opacity = "1";
		ShowMenu();
	});
}

//------------------------------------------------------------------------------------------//

function ShowMenu() {
	let nLocalID = Players.GetLocalPlayer();

	if (nLocalID == null || nLocalID === -1) return;

	let hPlayerInfo = CustomNetTables.GetTableValue("local_data", "localboard" + Game.GetLocalPlayerID());

	if (hPlayerInfo == undefined && nConnectionAttempts-- > 0) {
		$.Schedule(0.1, ShowMenu);
		return;
	}

	//custom heroes are no longer gated except Ceres
	//if (!bIsFreeHeroes && hPatreonTiers[hPlayerInfo.donator][0] < hPatreonTiers["Arcane"][0] && !vCustomHeroes[0][8].includes(Game.GetLocalPlayerInfo().player_steamid)) return;

	LoadHeroList();
	$("#HeroMenuButton").style.visibility = "visible";
	$("#HeroMenuButton").style.opacity = "1";
}

//------------------------------------------------------------------------------------------//

function ToggleHeroMenu() {
	if (bInUse) return;
	bInUse = true;
	$.Schedule(0.22, () => {
		bInUse = false;
	});

	let state = $("#CustomHeroPanel");
	if (state.style.opacity == "0.0" || state.style.opacity == null) {
		ClearHeroList();
		Game.EmitSound("ui_custom_lobby_dialog_slide");
		state.style.opacity = "0.98";
		state.style.transform = "none";
		state.style.visibility = "visible";
	} else {
		Game.EmitSound("ui_custom_lobby_quit_slide");
		state.style.opacity = "0.0";
		state.style.transform = "translateY(-400px)";
		$.Schedule(0.3, CollapseHeroMenu);
	}
}

//------------------------------------------------------------------------------------------//

function CollapseHeroMenu() {
	$("#CustomHeroPanel").style.visibility = "collapse";
}

//------------------------------------------------------------------------------------------//

function ClearHeroList() {
	let hPanel = $("#HeroList");

	for (let i = 0; i < hPanel.GetChildCount(); i++) {
		hPanel.GetChild(i).DeleteAsync(0);
	}

	$.Schedule(0.1, LoadHeroList);
}

//------------------------------------------------------------------------------------------//

function LoadHeroList() {
	CheckGlobalSettings();
	let nToDisplay = 0;
	for (let i = 0; i < vCustomHeroes.length; i++) {
		if (vCustomHeroes[i][8] != null && !vCustomHeroes[i][8].includes(Game.GetLocalPlayerInfo().player_steamid)){
			if (nToDisplay == i) nToDisplay++;
			continue;
		}

		let hParent = $.CreatePanel("Panel", $("#HeroList"), "HeroCard" + i);
		hParent.BLoadLayoutSnippet("HeroCard");
		hParent = $("#HeroList").FindChildTraverse("HeroCard" + i);
		hParent.AddClass("HeroCard");
		hParent.style.backgroundImage = "url('file://{images}/heroes/selection/" + vCustomHeroes[i][0] + ".png')";
		hParent.SetPanelEvent("onactivate", () => {
			DisplayHero(i);
		});
	}

	DisplayHero(nToDisplay);
}

//------------------------------------------------------------------------------------------//

function DisplayHero(nID) {
	if ($("#HeroInfo")) {
		$("#HeroInfo").DeleteAsync(0);
	}

	nCurrentID = nID;
	let nSteamID = Game.GetLocalPlayerInfo().player_steamid;
	let hPlayerInfo = CustomNetTables.GetTableValue("local_data", "localboard" + Game.GetLocalPlayerID());
	let bPicked = vAlreadyPicked[vCustomHeroes[nID][5]];
	let nTier = vCustomHeroes[nID][7];

	if (hPlayerInfo == undefined) hPlayerInfo = {donator: "Hallowed"};

	if (!bPicked && vCustomHeroes[nID][8] != null) {
		bPicked = !vCustomHeroes[nID][8].includes(nSteamID);
	}

	let hParent = $.CreatePanel("Panel", $("#CustomHeroPanel"), "HeroInfo");
	hParent.BLoadLayoutSnippet("HeroInfo");

	let hHeroHeader = hParent.FindChildTraverse("HeroHeader");
	let hModel = hParent.FindChildTraverse("HeroModel");
	let hAttributes = hParent.FindChildTraverse("HeroAttributes");
	let hAbilities = hParent.FindChildTraverse("AbilityPanel");
	let hPickButton = hParent.FindChildTraverse("SelectHero");

	hHeroHeader.FindChildTraverse("AttributeIcon").style.backgroundImage =
		'url("s2r://panorama/images/primary_attribute_icons/primary_attribute_icon_' +
		vCustomHeroes[nID][3] +
		'_psd.vtex")';
	hHeroHeader.FindChildTraverse("AttributeIcon").style.width = "32px";
	hHeroHeader.FindChildTraverse("AttributeIcon").style.height = "32px";
	hHeroHeader.FindChildTraverse("HeroName").text = vCustomHeroes[nID][0];

	$.CreatePanel(`DOTAUIEconSetPreview`, hModel, "HeroPreviewModel", {
		style: "width:100%;height:100%;z-index: 20;",
		itemdef: vCustomHeroes[nID][4],
		onload: "DOTAEconSetPreviewSetRotationSpeed( 2.5 )",
	});

	for (let j = 0; j < vCustomHeroAbilities[nID].length - 1; j++) {
		let sAbilityName = vCustomHeroAbilities[nID][j];
		$.CreatePanel(`DOTAAbilityImage`, hAbilities, "", {
			abilityname: sAbilityName,
			onmouseover: "DOTAShowAbilityTooltip('" + sAbilityName + "')",
			onmouseout: "DOTAHideAbilityTooltip()",
		});
	}

	$.CreatePanel(`Panel`, hAbilities, "Talent", {
		class: "StatBranch",
		scaling: "stretch-to-fit-preserve-aspect",
		onmouseover:
			"DOTAHUDShowHeroStatBranchTooltip('" +
			vCustomHeroAbilities[nID][vCustomHeroAbilities[nID].length - 1] +
			"')",
		onmouseout: "DOTAHUDHideStatBranchTooltip()",
	});

	$.CreatePanel(`Panel`, hAbilities, "Scepter", {
		class: "ScepterDetails",
		scaling: "stretch-to-fit-preserve-aspect",
		onmouseover:
			"DOTAHUDShowAghsStatusTooltip('" +
			vCustomHeroAbilities[nID][vCustomHeroAbilities[nID].length - 1] +
			"')",
		onmouseout: "DOTAHUDHideAghsStatusTooltip()",
	});

	if (bPicked == true) {
		hPickButton.style.saturation = "0";
	} else if (bIsFreeHeroes || hPatreonTiers[nTier][0] <= hPatreonTiers[hPlayerInfo.donator][0]) {
		hPickButton.SetPanelEvent("onactivate", () => {
			GameEvents.SendCustomGameEventToServer("select_custom_hero", {
				playerid: Players.GetLocalPlayer(),
				hero: vCustomHeroes[nID][5],
				heroid: nID,
			});
		});
	} else {
		hPickButton.style.saturation = "0";
		hPickButton.style.visibility = "collapse";
		$.Schedule(0.01, () => {
			$("#PatreonSubInfo").style.visibility = "visible";
			$("#PatreonSubLink").style.visibility = "visible";
			$("#PatreonSubInfo").text = "#" + nTier + "TierHero"
		});
	}

	hPickButton.FindChildTraverse("PickHeroName").text = vCustomHeroes[nID][0];
}

//------------------------------------------------------------------------------------------//

function LoadoutPreview(nID) {
	let hPanel = FindDotaHudElement("EconSetPreview2");

	$.CreatePanel(`DOTAUIEconSetPreview`, hPanel, "FinalPreviewModel", {
		style: "width:100%;height:100%;z-index: 20;",
		itemdef: vCustomHeroes[nID][4],
		allowrotation: "true",
	});
}

//------------------------------------------------------------------------------------------//

function HeroHasBeenPicked(params) {
	let hPanel = FindDotaHudElement("RadiantTeamPlayers");
	let nID = params.player;
	let sNewIcon = params.name;

	vAlreadyPicked[sNewIcon] = true;

	for (let i = 0; i < hPanel.GetChildCount(); i++) {
		let hCurrentPanel = hPanel.GetChild(i);
		if (hCurrentPanel.BHasClass("Slot" + nID)) {
			hCurrentPanel
				.FindChildTraverse("HeroImageContainer")
				.FindChildTraverse("HeroImage")
				.SetImage("file://{images}/heroes/" + sNewIcon + ".png");
		}
	}

	for (let i = 0; i < vCustomHeroes.length; i++) {
		if (vCustomHeroes[i][5] == sNewIcon) {
			DisableSelection(i);
			break;
		}
	}
}

//------------------------------------------------------------------------------------------//

function DisableSelection(nID) {
	if (nCurrentID == nID) {
		let hPanel = $("#HeroInfo").FindChildTraverse("SelectHero");
		hPanel.SetPanelEvent("onactivate", () => {});
		hPanel.style.saturation = "0";
	}
}

//------------------------------------------------------------------------------------------//

function HeroAvailable(params) {
	let nID = params.id;

	Game.EmitSound("HeroPicker.Selected");
	$.Schedule(0.6, () => {
		Game.EmitSound(vCustomHeroes[nID][6]);
	});
	ToggleHeroMenu();
	$.Schedule(1, () => {
		LoadoutPreview(nID);
	});
}

//------------------------------------------------------------------------------------------//

function HeroUnavailable(params) {
	DisplayHero(params.id);
}

//------------------------------------------------------------------------------------------//

(function () {
	GameEvents.Subscribe("custom_hero_picked", HeroHasBeenPicked);
	GameEvents.Subscribe("custom_hero_available", HeroAvailable);
	GameEvents.Subscribe("custom_hero_unavailable", HeroUnavailable);

	if (Game.GetState() === DOTA_GameState.DOTA_GAMERULES_STATE_HERO_SELECTION) OnPickScreen();
})();

//------------------------------------------------------------------------------------------//

function GetDotaHud() {
	var panel = $.GetContextPanel();
	while (panel && panel.id !== "Hud") {
		panel = panel.GetParent();
	}

	if (!panel) {
		throw new Error("Could not find Hud root from panel with id: " + $.GetContextPanel().id);
	}

	return panel;
}

//------------------------------------------------------------------------------------------//

function FindDotaHudElement(id) {
	return GetDotaHud().FindChildTraverse(id);
}