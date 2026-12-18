"use strict";
let hDifficulties = new Array();
hDifficulties[0] = "#easySelect";
hDifficulties[1] = "#mediumSelect";
hDifficulties[2] = "#hardSelect";
hDifficulties[3] = "#ultraSelect";

let nMaxVoteAttempts = 3;
let nCurrentVotes = 0;
let hLastSelectedDifficulty;
let flTimeLeft = -1;
let bPlayersAssigned = false;
//--------------------------------------------------------------------------------------------------
// Handler for when the Lock and Start button is pressed
//--------------------------------------------------------------------------------------------------
function OnLockAndStartPressed() {
	// Don't allow a forced start if there are unassigned players
	if (Game.GetUnassignedPlayerIDs().length > 0) return;

	let flRemaining = 5;

	if (Game.IsInToolsMode()) {
		flRemaining = 1//0.1;
	}

	//Game.AutoAssignPlayersToTeams();

	// Lock the team selection so that no more team changes can be made
	Game.SetTeamSelectionLocked(true);

	// Disable the auto start count down
	Game.SetAutoLaunchEnabled(false);

	// Set the remaining time before the game starts
	Game.SetRemainingSetupTime(flRemaining); //5
}

//--------------------------------------------------------------------------------------------------
// Handler for when the Cancel and Unlock button is pressed
//--------------------------------------------------------------------------------------------------
function OnCancelAndUnlockPressed() {
	// Unlock the team selection, allowing the players to change teams again
	Game.SetTeamSelectionLocked(false);

	// Stop the countdown timer
	Game.SetRemainingSetupTime(-1);
}

//--------------------------------------------------------------------------------------------------
// Check to see if the local player has host privileges and set the 'player_has_host_privileges' on
// the root panel if so, this allows buttons to only be displayed for the host.
//--------------------------------------------------------------------------------------------------
function CheckForHostPrivileges() {
	var playerInfo = Game.GetLocalPlayerInfo();
	if (!playerInfo) return;

	// Set the "player_has_host_privileges" class on the panel, this can be used
	// to have some sub-panels on display or be enabled for the host player.
	$.GetContextPanel().SetHasClass("player_has_host_privileges", playerInfo.player_has_host_privileges);
}

//--------------------------------------------------------------------------------------------------
// Update the state for the transition timer periodically
//--------------------------------------------------------------------------------------------------
function UpdateTimer() {
	var gameTime = Game.GetGameTime();
	var transitionTime = Game.GetStateTransitionTime();
	let flTimer = Math.max(0, Math.floor(transitionTime - gameTime));
	CheckForHostPrivileges();

	if (transitionTime >= 0) {
		flTimeLeft = flTimer;
		$("#StartGameCountdownTimer").SetDialogVariableInt("countdown_timer_seconds", flTimer);
		$("#StartGameCountdownTimer").SetHasClass("countdown_active", true);
		$("#StartGameCountdownTimer").SetHasClass("countdown_inactive", false);
	} else {
		flTimeLeft = -1;
		$("#StartGameCountdownTimer").SetHasClass("countdown_active", false);
		$("#StartGameCountdownTimer").SetHasClass("countdown_inactive", true);
	}

	var autoLaunch = Game.GetAutoLaunchEnabled();
	$("#StartGameCountdownTimer").SetHasClass("auto_start", autoLaunch);
	$("#StartGameCountdownTimer").SetHasClass("forced_start", autoLaunch == false);

	// Allow the ui to update its state based on team selection being locked or unlocked
	$.GetContextPanel().SetHasClass("teams_locked", Game.GetTeamSelectionLocked());
	$.GetContextPanel().SetHasClass("teams_unlocked", Game.GetTeamSelectionLocked() == false);

	$.Schedule(0.1, UpdateTimer);
}

function DifficultyUpdate(event_data) {
	var label_color = $("#CustomGameCurrDiffText");
	if (event_data["difficulty"] == "0") {
		$("#CustomGameCurrDiffText").text = "Easy";
		label_color.style.color = "#5ebd51";
	} else if (event_data["difficulty"] == "1") {
		$("#CustomGameCurrDiffText").text = "Medium";
		label_color.style.color = "#dbde54";
	} else if (event_data["difficulty"] == "2") {
		$("#CustomGameCurrDiffText").text = "Hard";
		label_color.style.color = "#ff7e22";
	} else {
		$("#CustomGameCurrDiffText").text = "Ultra";
		label_color.style.color = "#ff2222";
	}
}

function VoteMedium() {
	GameEvents.SendCustomGameEventToServer("setting_vote", { category: "difficulty", vote: 1 });
}

function OnVoteButtonPressed(category, vote) {
	if (nCurrentVotes >= nMaxVoteAttempts || (flTimeLeft != -1 && flTimeLeft <= 1)) {
		if (hLastSelectedDifficulty != null) {
			$(hLastSelectedDifficulty).checked = true;
			return;
		} else {
			$("#mediumSelect").checked = true;
			return;
		}
	}

	if (hLastSelectedDifficulty == hDifficulties[vote]) return;

	GameEvents.SendCustomGameEventToServer("setting_vote", { category: category, vote: vote });
	if (hLastSelectedDifficulty == null && hDifficulties[vote] == "#mediumSelect") {
		hLastSelectedDifficulty = hDifficulties[vote];
		return;
	}

	nCurrentVotes = nCurrentVotes + 1;
	hLastSelectedDifficulty = hDifficulties[vote];

	if (nCurrentVotes >= nMaxVoteAttempts) {
		let voteIcon = $("#DifficultyHelpIcon");
		voteIcon.SetHasClass("DifficultyHelpIconCanVote", false);
		voteIcon.SetHasClass("DifficultyHelpIconCannotVote", true);

		$("#DifficultyHelpIcon").SetPanelEvent("onmouseover", () => {
			$.DispatchEvent(
				"DOTAShowTextTooltip",
				$("#DifficultyHelpIcon"),
				'Vote attempts left: <font color="red">' + (nMaxVoteAttempts - nCurrentVotes) + "</font>"
			);
		});
	}
}

function OnVoteLoadingDone() {
	$("#mediumSelect").checked = true;
	var label = $("#CustomGameCurrDiffText");
	label.text = "Medium";
	label.style.color = "#dbde54";

	VoteMedium();

	var desc = "";
	var mapInfo = Game.GetMapInfo();

	if (mapInfo.map_display_name.includes("5")) desc = "5 Players";
	else if (mapInfo.map_display_name.includes("3")) desc = "3 Players";
	else desc = "2 Players";
	$("#MapInfo").SetDialogVariable("map_name", desc);

	$("#DifficultyHelpIcon").SetPanelEvent("onmouseover", () => {
		$.DispatchEvent(
			"DOTAShowTextTooltip",
			$("#DifficultyHelpIcon"),
			'Vote attempts left: <font color="#49bf57">' + (nMaxVoteAttempts - nCurrentVotes) + "</font>"
		);
	});
	$("#DifficultyHelpIcon").SetPanelEvent("onmouseout", () => {
		$.DispatchEvent("DOTAHideTextTooltip");
	});
}

function LoadHUD() {
	if (bPlayersAssigned == false) {
		bPlayersAssigned == true;
		Game.AutoAssignPlayersToTeams();
	}

	if ($("#TeamSelectContainer") == null) {
		$.Schedule(0.1, LoadHUD);
		return;
	}

	$("#TeamSelectContainer").SetAcceptsFocus(true); // Prevents the chat window from taking focus by default

	var mapInfo = Game.GetMapInfo();
	//$( "#MapInfo" ).SetDialogVariable( "map_name", mapInfo.map_display_name );

	if (mapInfo.map_display_name.indexOf("ultra") !== -1) {
		$("#CustomGameCurrDiffText").text = "Ultra";
		$("#CustomGameCurrDiffText").style.color = "red";
		$("#CustomSettingPanel").visible = false;
		$("#CancelAndUnlockButton").visible = false;
		OnLockAndStartPressed();
	}

	// Start updating the timer, this function will schedule itself to be called periodically
	UpdateTimer();

	GameEvents.Subscribe("info_difficulty", DifficultyUpdate);

	var easyBtn = $("#easySelect");
	var mediumBtn = $("#mediumSelect");
	var hardBtn = $("#hardSelect");
	var ultraBtn = $("#ultraSelect");

	easyBtn.SetPanelEvent("onmouseover", () => {
		$.DispatchEvent("DOTAShowTextTooltip", easyBtn, $.Localize("#EasySelect"));
	});
	easyBtn.SetPanelEvent("onmouseout", () => {
		$.DispatchEvent("DOTAHideTextTooltip");
	});

	mediumBtn.SetPanelEvent("onmouseover", () => {
		$.DispatchEvent("DOTAShowTextTooltip", mediumBtn, $.Localize("#MediumSelect"));
	});
	mediumBtn.SetPanelEvent("onmouseout", () => {
		$.DispatchEvent("DOTAHideTextTooltip");
	});

	hardBtn.SetPanelEvent("onmouseover", () => {
		$.DispatchEvent("DOTAShowTextTooltip", hardBtn, $.Localize("#HardSelect"));
	});
	hardBtn.SetPanelEvent("onmouseout", () => {
		$.DispatchEvent("DOTAHideTextTooltip");
	});

	ultraBtn.SetPanelEvent("onmouseover", () => {
		$.DispatchEvent("DOTAShowTextTooltip", ultraBtn, $.Localize("#UltraSelect"));
	});
	ultraBtn.SetPanelEvent("onmouseout", () => {
		$.DispatchEvent("DOTAHideTextTooltip");
	});
}

//--------------------------------------------------------------------------------------------------
// Entry point called when the team select panel is created
//--------------------------------------------------------------------------------------------------
(function () {
	LoadHUD();
})();
