const colorTable = {
    "4294931763": "#3375FF",
    "4290772838": "#66FFBF",
    "4290707647": "#BF00BF",
    "4278972659": "#F3F00B",
    "4278217727": "#FF6B00"
};

/*---------------------------------------------------------------------------------------------------------*/

(function() {
    GameEvents.Subscribe("votekick_start_error", VoteKickError);
    GameEvents.Subscribe("votekick_player", StartVote);
    GameEvents.Subscribe("update_votekick", UpdateVote);
    GameEvents.Subscribe("votekick_failed", VoteFailed);
    GameEvents.Subscribe("votekick_success", VoteSuccess);
    GameEvents.Subscribe("votekick_stop", StopVote);

    $.Schedule(0.1, Run);
})();

/*---------------------------------------------------------------------------------------------------------*/

function Run() {
    AddKickButton();
    $("#VoteKickLabel").text = $.Localize("#votekick_menu_title");
}

/*---------------------------------------------------------------------------------------------------------*/

function AddKickButton(){
    const hButtonbar = FindDotaHudElement("ButtonBar");
    if (!hButtonbar) return;

    const hKickButton = hButtonbar.FindChild("VoteKickButton") || $.CreatePanel("Button", hButtonbar, "VoteKickButton");

    hKickButton.style.backgroundImage = `url('file://{images}/custom_game/votekick.png')`;
    hKickButton.style.backgroundSize = "100% 100%";

    hKickButton.SetPanelEvent("onactivate", () => ToggleVote());
    hKickButton.SetPanelEvent("onmouseover", () => $.DispatchEvent("DOTAShowTextTooltip", hKickButton, Localize("votekick_button")));
    hKickButton.SetPanelEvent("onmouseout", () => $.DispatchEvent("DOTAHideTextTooltip"));  
}

/*---------------------------------------------------------------------------------------------------------*/

function ToggleVote() { 
    let hPanel = $("#InitiateVote");

    if (hPanel.style.opacity == '0.0' || hPanel.style.opacity == null){
        AddAllPlayers();
        Game.EmitSound( "ui.match_open" );
        hPanel.style.opacity = '0.99';
        hPanel.style.transform = 'none';
        hPanel.style.visibility = 'visible';
    }
    else {
        Game.EmitSound( "ui.match_close" );
        hPanel.style.opacity = '0.0';
        hPanel.style.transform = 'translateY(800px)';
        $.Schedule(0.3, () => {$('#InitiateVote').style.visibility = 'collapse';ClearPlayers();})
    }
}

/*---------------------------------------------------------------------------------------------------------*/

function AddAllPlayers() {
    let nLocalID = Players.GetLocalPlayer()

    for (let i=0;i<5;i++) {
        if (Players.IsValidPlayerID(i) && i != nLocalID && Players.GetPlayerHeroEntityIndex(i)) {
            AddPlayer(i);
        }
    }
}

/*---------------------------------------------------------------------------------------------------------*/

function ClearPlayers() {
    let hPlayerList = $("#PlayerContainer");

    for (let i = 0; i < hPlayerList.GetChildCount(); i++) {
        hPlayerList.GetChild(0).DeleteAsync(0);
    }
}

/*---------------------------------------------------------------------------------------------------------*/

function AddPlayer(nID) {
    let vInfo = Game.GetPlayerInfo(nID)
    let hRoot = $.CreatePanel("Panel", $("#PlayerContainer"), "Player"+nID);

    hRoot.BLoadLayoutSnippet("Player");
    hRoot.FindChildTraverse("PlayerAvatar").steamid = vInfo.player_steamid;
    hRoot.FindChildTraverse("PlayerNameScoreboard").steamid = vInfo.player_steamid;
    hRoot.FindChildTraverse("PlayerColor").style.backgroundColor = colorTable[Players.GetPlayerColor(nID)]
    hRoot.FindChildTraverse("HeroIcon").SetImage('file://{images}/heroes/' + vInfo.player_selected_hero + '.png');
    hRoot.FindChildTraverse("KickPlayerLabel").text = $.Localize("#DOTA_TeamKickLabel")
    hRoot.FindChildTraverse("KickPlayer").SetPanelEvent('onactivate',() => {
        GameEvents.SendCustomGameEventToServer("attempt_kick", {caller : Players.GetLocalPlayer(), target : nID});
    })
}

/*---------------------------------------------------------------------------------------------------------*/

function VoteKickError(params) {
    let hLabel = $("#ErrorLabel");
    let sMessage = params.message;

    if (hLabel.BHasClass("FlashWhite")) {
        hLabel.RemoveClass("FlashWhite")
    }

    hLabel.text = $.Localize("#" + sMessage);
    hLabel.AddClass("FlashWhite")
    Game.EmitSound("General.CastFail_AbilityNotLearned");
}

/*---------------------------------------------------------------------------------------------------------*/

function StartVote(params) {
    let nCallerID = params.caller;
    let nTargetID = params.target;
    let vCallerInfo = Game.GetPlayerInfo(nCallerID);
    let vTargetInfo = Game.GetPlayerInfo(nTargetID);
    let hContainer = $("#VoteInProgress");
    let nLocalID = Players.GetLocalPlayer();

    if (hContainer.GetChildCount() > 0) {
        for (let i=0; i<hContainer.GetChildCount();i++) {
            hContainer.GetChild(i).DeleteAsync(0)
        }
    }

    let hRoot = $.CreatePanel("Panel", $("#VoteInProgress"), "Votekick");
    hRoot.BLoadLayoutSnippet("Votekick");

    hRoot.FindChildTraverse("StarterName").steamid = vCallerInfo.player_steamid;
    hRoot.FindChildTraverse("StarterIcon").SetImage('file://{images}/heroes/' + vCallerInfo.player_selected_hero + '.png');

    hRoot.FindChildTraverse("TargetName").steamid = vTargetInfo.player_steamid;
    hRoot.FindChildTraverse("TargetIcon").SetImage('file://{images}/heroes/' + vTargetInfo.player_selected_hero + '.png');

    // Localization
    hRoot.FindChildTraverse("YesLabel").text = $.Localize('#UI_Yes');
    hRoot.FindChildTraverse("NoLabel").text = $.Localize('#UI_No');
    hRoot.FindChildTraverse("KickLabel").text = $.Localize("#DOTA_Guild_Context_KickPlayer") + ":";
    hRoot.FindChildTraverse("VoteStarter").text = $.Localize("#hud_votekick_by");


    hRoot.FindChildTraverse("ActiveVote").style.visibility = "visible";

    if (nLocalID == nCallerID) {
        hRoot.FindChildTraverse("ActiveVote").style.visibility = "collapse";
        hRoot.FindChildTraverse("HasVoted").style.visibility = "visible";
        hRoot.FindChildTraverse("LocalChoice").text = $.Localize('#UI_Yes');
        hRoot.FindChildTraverse("LocalChoice").style.color = "#51c44d";
    } else if (nLocalID == nTargetID) {
        hRoot.FindChildTraverse("ActiveVote").style.visibility = "collapse";
        hRoot.FindChildTraverse("HasVoted").style.visibility = "visible";
        hRoot.FindChildTraverse("LocalChoice").text = $.Localize('#UI_No');
        hRoot.FindChildTraverse("LocalChoice").style.color = "#f55142";
    } else {
        hRoot.FindChildTraverse("VoteYes").SetPanelEvent('onactivate',() => {
            hRoot.FindChildTraverse("ActiveVote").style.visibility = "collapse";
            hRoot.FindChildTraverse("HasVoted").style.visibility = "visible";
            hRoot.FindChildTraverse("LocalChoice").text = $.Localize('#UI_Yes');
            hRoot.FindChildTraverse("LocalChoice").style.color = "#51c44d";
            GameEvents.SendCustomGameEventToServer("count_vote", {caller : Players.GetLocalPlayer(), vote : true});
        })

        hRoot.FindChildTraverse("VoteNo").SetPanelEvent('onactivate',() => {
            hRoot.FindChildTraverse("ActiveVote").style.visibility = "collapse";
            hRoot.FindChildTraverse("HasVoted").style.visibility = "visible";
            hRoot.FindChildTraverse("LocalChoice").text = $.Localize('#UI_No');
            hRoot.FindChildTraverse("LocalChoice").style.color = "#f55142";
            GameEvents.SendCustomGameEventToServer("count_vote", {caller : Players.GetLocalPlayer(), vote : false});
        })
    }

    hRoot.style.transform = 'none';
    hRoot.style.opacity = 1;

    Game.EmitSound("Relic.Received");
}

/*---------------------------------------------------------------------------------------------------------*/

function UpdateVote(params) {
    let hContainer = $("#VoteInProgress").GetChild(0);
    let nPositives = params.positives;
    let nNegatives = params.negatives;
    
    hContainer.FindChildTraverse("AgreeCount").text = nPositives;
    hContainer.FindChildTraverse("DisagreeCount").text = nNegatives;

    Game.EmitSound("ui.click_alt");
}

/*---------------------------------------------------------------------------------------------------------*/

function VoteSuccess() {
    let hContainer = $("#VoteInProgress").GetChild(0);
    let hFinishedHeader = hContainer.FindChildTraverse("FinishedVoteHeader")
    hContainer.FindChildTraverse("ActiveVoteHeader").style.visibility = "collapse";
    hFinishedHeader.style.visibility = "visible";
    hFinishedHeader.FindChildTraverse("VoteResult").style.color = "#66ff75";
    hFinishedHeader.FindChildTraverse("VoteResult").text = $.Localize("#hud_votekick_passed");
    Game.EmitSound("ui.herochallenge_swap");
}

/*---------------------------------------------------------------------------------------------------------*/

function VoteFailed() {
    let hContainer = $("#VoteInProgress").GetChild(0);
    let hFinishedHeader = hContainer.FindChildTraverse("FinishedVoteHeader")
    hContainer.FindChildTraverse("ActiveVoteHeader").style.visibility = "collapse";
    hFinishedHeader.style.visibility = "visible";
    hFinishedHeader.FindChildTraverse("VoteResult").style.color = "#ff6666";
    hFinishedHeader.FindChildTraverse("VoteResult").text = $.Localize("#hud_votekick_failed");
    Game.EmitSound("FINDMATCH_QUIT");
}

/*---------------------------------------------------------------------------------------------------------*/

function StopVote() {
    let hContainer = $("#VoteInProgress");
    let hRoot = hContainer.GetChild(0);

    hRoot.style.transitionDuration = '.3s';
    hRoot.style.transform = 'translateX(-400px)';
    hRoot.style.opacity = 0;

    if (hContainer.GetChildCount() > 0) {
        for (let i=0; i<hContainer.GetChildCount();i++) {
            hContainer.GetChild(i).DeleteAsync(0.5);
        }
    }
}

//for (let i = 80; i<120; i++)
//    print("keybind %s is %s", i, Game.GetKeybindForCommand(i));


// Slot 1 86
// QuickSlot1 94
// Slot2 87
// QuickSlot2 95

//$.Msg(Game.GetKeybindForCommand(86));
//$.Msg(Game.GetKeybindForInventorySlot(0))