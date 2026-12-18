let SPRAYS_CONTAINER = $("#SprayContentPicker");
let WHEEL_CONTAINER = $("#WheelLinesList");
let active_button_id = -1;

/**************************************************/

function OpenCosmeticMenu() {
    $.GetContextPanel().GetChild(0).visible = true;
    $.GetContextPanel().FindChildTraverse("cosmetic_main").visible = true;
    $.GetContextPanel().RemoveClass("OutOfWay");
    Game.EmitSound("ui_settings_slide_out");
}

/**************************************************/

function CloseCosmeticMenu() {
    $.GetContextPanel().GetChild(0).visible = false;
    $.GetContextPanel().FindChildTraverse("cosmetic_main").visible = false;
    $.GetContextPanel().AddClass("OutOfWay");
}

/**************************************************/

function PopulateSprays() {
    for (let i = 0; i < sprays.length; i++) {
        let spray_panel = $.CreatePanel("Panel", SPRAYS_CONTAINER, "SprayContent");
        spray_panel.BLoadLayoutSnippet("spray");
        spray_panel.GetChild(1).SetImage("file://{images}/custom_game/cosmetic_content/sprays/" + sprays[i] + ".png");

        spray_panel.FindChildTraverse("EquipButton").SetPanelEvent("onactivate", () => {
            equipped_spray = sprays[i];
            ClearSprays();
            PopulateSprays();
            EquipSpray(sprays[i]);
        })
        
        if (sprays[i] == equipped_spray) {
            spray_panel.FindChildTraverse("EquipButton").style.visibility = "collapse";
            spray_panel.FindChildTraverse("OwnedLabel").text = "equipped"
            spray_panel.GetChild(0).style.opacity = "1";
        } else if (!(sprays[i] in unlocked_sprays)) {
            spray_panel.FindChildTraverse("ActionButton").style.opacity = "1";
            spray_panel.FindChildTraverse("OwnedLabel").style.visibility = "collapse";
        }
    }
}

/**************************************************/

function ClearSprays() {
    for (let i = 0; i < SPRAYS_CONTAINER.GetChildCount(); i++) {
        SPRAYS_CONTAINER.GetChild(i).DeleteAsync(0);
    }
}

/**************************************************/

function EquipSpray(spray_id) {
    GameEvents.SendCustomGameEventToServer("CosmeticContent:EquipSpray", {player_id: Players.GetLocalPlayer(), spray_id: spray_id});
}

/**************************************************/

function UpdateVoiceLines() {
    GameEvents.SendCustomGameEventToServer("CosmeticContent:UpdateVoiceLines", {active_lines: active_lines});
}

/**************************************************/
 
function PopulateVoiceLines(force_owned_only) {
    for (const category in CATEGORIES) {
        const lines = CATEGORIES[category];
        let category_owned = false;
        let bundle_panel = $.CreatePanel("Panel", WHEEL_CONTAINER, "WheelLinesBundle");
        let category_panel = $.CreatePanel("Panel", bundle_panel, "WheelLineCategory");
        
        category_panel.BLoadLayoutSnippet("LineCategory");
        category_panel.FindChildTraverse("HeaderTitle").text = $.Localize(category);
        
        for (const lineHeader of lines) {
            if (!VOICE_LINES.hasOwnProperty(lineHeader)) continue;

            if (unlocked_lines.includes(lineHeader)) {
                category_owned = true;
            } else if (force_owned_only) continue;
        
            let voiceLineInfo = VOICE_LINES[lineHeader];

            let phrase_panel = $.CreatePanel("Panel", bundle_panel, "WheelPhraseLine");

            phrase_panel.BLoadLayoutSnippet("PhraseLine");

            let message = $.Localize(voiceLineInfo.message);
            let translation = voiceLineInfo.translation != undefined ? $.Localize(voiceLineInfo.translation) : "";

            if (translation == message) translation = ""; 

            let info_panel = phrase_panel.GetChild(1);
            info_panel.GetChild(0).text = translation;
            info_panel.GetChild(1).text = voiceLineInfo.source ? "- " + voiceLineInfo.source : "";

            phrase_panel.FindChildTraverse("WheelPhraseText").text = $.Localize(voiceLineInfo.message);

            let sound_button = phrase_panel.FindChildTraverse("ChatWheelSoundButton");

            sound_button.SetPanelEvent("onactivate", () => {
                Game.EmitSound(voiceLineInfo.sound);
            });

            sound_button.SetPanelEvent("onmouseover", () => {
                $.DispatchEvent(
                    "DOTAShowTextTooltip",
                    sound_button,
                    "Play Sound"
                );
            });

            sound_button.SetPanelEvent("onmouseout", () => {
                $.DispatchEvent("DOTAHideTextTooltip");
            });

            if (unlocked_lines.includes(lineHeader)) {
                phrase_panel.AddClass("LineIsUnlocked");
            }

            if (force_owned_only) {
                phrase_panel.SetPanelEvent("onactivate", () => {
                    LinePicked(lineHeader, voiceLineInfo.label, voiceLineInfo.sound);
                });
            }
        }
        if (!category_owned && (HideLockedLines || force_owned_only)) bundle_panel.DeleteAsync(0);
    }
}

/**************************************************/

function ClearVoiceLines() {
    for (let i = 0; i < WHEEL_CONTAINER.GetChildCount(); i++) {
        WHEEL_CONTAINER.GetChild(i).DeleteAsync(0);
    } 
}

/**************************************************/

function LinePicked(line_id, line_label, line_sound) {
    if (!IsCurrentlySelectingLine()) return;
    active_lines[active_button_id][0] = line_label;
    active_lines[active_button_id][1] = line_sound;
    active_lines[active_button_id][2] = line_id;
    UnselectButton();
    FillSavedLines();
}

/**************************************************/

function PickLineForButton(button_id) {
    if (IsCurrentlySelectingLine()) UnselectButton();

    let button = $("#WheelButton" + button_id)
    button.AddClass("ChoosingLine");
    $("#WheelChoicesContainer").AddClass("Active");
    $("#WheelChoicesContainer").style.backgroundColor = "gradient( linear, 0% 0%, 0% 100%, from( #452354 ), to( #1F2533 ) )";
    $("#WheelChoicesContainer").style.boxShadow = "#000000dd 0px 0px 12px 0px";

    active_button_id = button_id;

    LoadChatWheel(true);
}

/**************************************************/

function ClearLine(button_id) {
    active_lines[button_id] = ["", ""];
    FillSavedLines();
    Game.EmitSound("General.ButtonClick");
}

/**************************************************/

function UnselectButton() {
    if (!IsCurrentlySelectingLine())  return;
    $("#WheelButton" + active_button_id).RemoveClass("ChoosingLine");
    $("#WheelChoicesContainer").RemoveClass("Active");
    $("#WheelChoicesContainer").style.backgroundColor = "gradient(linear, 0% 0%, 0% 100%, from(#202023), to(#202023))";
    $("#WheelChoicesContainer").style.boxShadow = "#00000033 0px 0px 4px 0px";
    active_button_id = -1;
    LoadChatWheel(HideLockedLines);
}

/**************************************************/

function IsCurrentlySelectingLine() {
    return active_button_id > -1;
}

/**************************************************/

function LoadSprays() {
    ClearSprays();
    PopulateSprays();
    SwitchMenu(true, false, false);
}

/**************************************************/

function LoadChatWheel(force_owned_only) {
    FillSavedLines();
    ClearVoiceLines();
    PopulateVoiceLines(force_owned_only);
    SwitchMenu(false, true, false);
}

/**************************************************/

function LoadPets() {
    SwitchMenu(false, false, true);
}

/**************************************************/

function SwitchMenu(sprays, voicewheel, pets) {
    $("#SprayContentPicker").visible = sprays;
    $("#VoiceLinePicker").visible = voicewheel;
    $("#PetPicker").visible = pets;
    Game.EmitSound("General.ButtonClick");
}

/**************************************************/

function FillSavedLines() {
    for (let i = 0; i < 10; i++) {
        let button = $("#WheelButton" + i);

        if (active_lines[i] != undefined) {
            button.text = $.Localize(active_lines[i][0]);
        }

        button.SetPanelEvent("onmouseover", () => {
            $.DispatchEvent(
                "DOTAShowTextTooltip",
                button,
                "Right click to clear"
            );
        });
        button.SetPanelEvent("onmouseout", () => {
            $.DispatchEvent("DOTAHideTextTooltip");
        });
    }

    UpdateVoiceLines();
}

/**************************************************/

let HideLockedLines = false;

/**************************************************/

function SwitchLockedLines(sound) {
	if (!HideLockedLines) {
		HideLockedLines = true;
		$("#HideLockedLinesTogglePillCircle").style.transform = "translateX(24px)";
		$("#HideLockedLinesTogglePillActive").style.width = "100%";
	} else {
		HideLockedLines = false;
		$("#HideLockedLinesTogglePillCircle").style.transform = "none";
		$("#HideLockedLinesTogglePillActive").style.width = "0%";
	}

    LoadChatWheel(IsCurrentlySelectingLine() || HideLockedLines);
}

/**************************************************/

function VoiceLinesAcquired(event) {
    let temp = event.data;
    for (let key in temp) {
        if (temp.hasOwnProperty(key)) {
            VOICE_LINES = { ...VOICE_LINES, ...temp[key] };
        }
    }
    PopulateVoiceLines(false)
}

/**************************************************/

(function() {
    GameEvents.SendCustomGameEventToServer("CosmeticContent:RequestVoiceLinePacks", {});

    let parent = FindDotaHudElement("SecondaryAbilityContainer").GetChild(1);

    for (let i = 0; i < parent.GetChildCount(); i++) {
        if (parent.GetChild(i).id == "OpenCosmeticMenu") parent.GetChild(i).DeleteAsync(0);
    }


    $("#OpenCosmeticMenu").SetParent(FindDotaHudElement("SecondaryAbilityContainer").GetChild(1));
    $("#PlayerAvatar").steamid = Game.GetPlayerInfo(Players.GetLocalPlayer()).player_steamid;
    $("#PlayerName").steamid = Game.GetPlayerInfo(Players.GetLocalPlayer()).player_steamid;
    
    LoadSprays();
    CloseCosmeticMenu();

    GameEvents.Subscribe("CosmeticContent:SetupLines", VoiceLinesAcquired);
})();