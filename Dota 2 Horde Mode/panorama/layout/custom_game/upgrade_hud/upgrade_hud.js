"use strict";

/*---------------------------------------------------------------------------------------------------------*/

let arrUpgradeCost = new Array();
arrUpgradeCost["tower_enhancer"] = 400;
arrUpgradeCost["tower_radiant_multi_shot"] = 650;
arrUpgradeCost["tower_aura"] = 325;
arrUpgradeCost["barracks_creep_attributes"] = 600;
arrUpgradeCost["barracks_creep_number"] = 350;

/*---------------------------------------------------------------------------------------------------------*/

let sArrAcceptedAbilities = new Array(
    "tower_aura",
    "tower_enhancer",
    "tower_radiant_multi_shot",
    "barracks_creep_attributes",
    "barracks_creep_number",
)

/*---------------------------------------------------------------------------------------------------------*/

function UpdateUnit() {
    ClearHUD();
    const nUnitID = Players.GetLocalPlayerPortraitUnit();
    if ((Entities.IsTower(nUnitID) || Entities.IsBarracks(nUnitID)) && Entities.GetTeamNumber(nUnitID) == DOTATeam_t.DOTA_TEAM_GOODGUYS ) {
        for (let i = 0; i < Entities.GetAbilityCount(nUnitID); i++) {
            let nAbilityID = Entities.GetAbility(nUnitID, i)
            let sAbilityName = Abilities.GetAbilityName(nAbilityID)

            if (nAbilityID && CanBeUpgraded(sAbilityName) && Abilities.CanAbilityBeUpgraded(nAbilityID, false) != AbilityLearnResult_t.ABILITY_CANNOT_BE_UPGRADED_AT_MAX) {
                let hContainer = FindDotaHudElement("Ability" + i);
                let hRoot = $.CreatePanel("Panel", $("#LoadButton"), "LevelUpTower");

                hRoot.BLoadLayoutSnippet("LevelUpTower");
                hRoot.FindChildTraverse("LevelUpTowerButton").SetPanelEvent("onactivate", () => {
                    if (IsUpgradeRestricted(sAbilityName, nAbilityID)) return;

                    GameEvents.SendCustomGameEventToServer("upgrade_building", { id: Players.GetLocalPlayer(), ability_name: sAbilityName, ent_idx: nUnitID})
                    ClearHUD();
                })

                hRoot.FindChildTraverse("LevelUpTowerButton").SetPanelEvent('onmouseover',() => {
                    $.DispatchEvent("DOTAShowAbilityTooltipForEntityIndex", hContainer.FindChildTraverse("AbilityImage"), sAbilityName, nUnitID);
                })

                hRoot.FindChildTraverse("LevelUpTowerButton").SetPanelEvent('onmouseout',() => {
                    $.DispatchEvent("DOTAHideAbilityTooltip");
                })

                hRoot.SetParent(hContainer.FindChildTraverse("ButtonWithLevelUpTab"));
            }
        }
    }
    else {
        ClearHUD();
    }     
}

/*---------------------------------------------------------------------------------------------------------*/

function ClearHUD() {
    for (let i = 0; i < 4; i ++) {
        let hPanel = FindDotaHudElement("Ability" + i);

        if (hPanel != undefined && hPanel.FindChildTraverse("LevelUpTower")) {
            hPanel.FindChildTraverse("LevelUpTower").DeleteAsync(0);
        }
    }
}

/*---------------------------------------------------------------------------------------------------------*/

function UnitUpgraded() {
    Game.EmitSound("General.Buy");
}

/*---------------------------------------------------------------------------------------------------------*/

function RebuildHUD() {
    ClearHUD();
    UpdateUnit();
}

/*---------------------------------------------------------------------------------------------------------*/

function UpgradeFailed() {
    ClearHUD();
    UpdateUnit();
}

/*---------------------------------------------------------------------------------------------------------*/

function IsUpgradeRestricted(sAbilityName, nAbilityID) {
    if (Game.IsGamePaused()) {
        GameEvents.SendEventClientSide("dota_hud_error_message", {splitscreenplayer: 0, reason: 80, message: "dota_hud_error_game_is_paused"});
        return true
    }

    if (Players.GetGold(Players.GetLocalPlayer()) < arrUpgradeCost[sAbilityName]) {
        GameEvents.SendEventClientSide("dota_hud_error_message", {splitscreenplayer: 0, reason: 80, message: "dota_hud_error_not_enough_gold"});
        return true
    }

    if (Abilities.CanAbilityBeUpgraded(nAbilityID, false) == AbilityLearnResult_t.ABILITY_CANNOT_BE_UPGRADED_AT_MAX) {
        GameEvents.SendEventClientSide("dota_hud_error_message", {splitscreenplayer: 0, reason: 80, message: "dota_hud_error_ability_cant_upgrade_at_max"});
        return true
    }


    return false
}

/*---------------------------------------------------------------------------------------------------------*/

function CanBeUpgraded(sAbilityName) {
    return sArrAcceptedAbilities.includes(sAbilityName);
}

/*---------------------------------------------------------------------------------------------------------*/

(function(){
    GameEvents.Subscribe('dota_player_update_query_unit', UpdateUnit);
    GameEvents.Subscribe('dota_player_update_selected_unit', UpdateUnit);
    GameEvents.Subscribe("building_upgraded", UnitUpgraded);
    GameEvents.Subscribe("building_upgrade_fail", UpgradeFailed);
    GameEvents.Subscribe("building_upgrade_refresh", RebuildHUD);
})();

/*---------------------------------------------------------------------------------------------------------*/

function GetDotaHud() {
    var panel = $.GetContextPanel();
    while (panel && panel.id !== 'Hud') {
        panel = panel.GetParent();
    }

    if (!panel) {
        throw new Error('Could not find Hud root from panel with id: ' + $.GetContextPanel().id);
    }

    return panel;
}

/*---------------------------------------------------------------------------------------------------------*/

function FindDotaHudElement(id) {
    return GetDotaHud().FindChildTraverse(id);
}