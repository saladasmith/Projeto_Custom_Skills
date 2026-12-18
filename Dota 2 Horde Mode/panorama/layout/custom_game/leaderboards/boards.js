var LEADER_BOARD = {};
var LOCAL_DATA = {};

//var OnLeaderboard = false;
function AddPlayer(rank, id, points, win, loss){
	//add panel
	let panel = $.CreatePanel('Panel', $('#Players'),'');
	panel.BLoadLayoutSnippet("Player");
	//var playerInfo = Game.GetPlayerInfo(0);
	panel.SetDialogVariable('PlayerRank', rank);
	panel.FindChildTraverse("PlayerImageDisplay").accountid = id;

	panel.FindChildTraverse("PlayerNameDisplay").accountid = id;

	panel.SetDialogVariable('PlayerPoint', Math.floor(points));
	panel.SetDialogVariable('PlayerWin', win);
	panel.SetDialogVariable('PlayerLoss', loss);

}
//AddLbButton()
function AddLbButton(){
	const container = $.GetContextPanel().GetParent().GetParent().GetParent().FindChildTraverse('ButtonBar')

	if (container){
		let button = container.FindChild('MainLB') || $.CreatePanel('Button',container,'MainLB')
		button.style.backgroundImage = `url('file://{images}/trophy.png')`
		button.style.backgroundSize = "100% 100%";
		button.className = "MainLB";
		button.SetPanelEvent('onactivate',() => {
			ToggleLB();
		})

		button.SetPanelEvent('onmouseover',() => {
			$.DispatchEvent("DOTAShowTextTooltip", button, 'Leaderboards');
		})

		button.SetPanelEvent('onmouseout',() => {
			$.DispatchEvent("DOTAHideTextTooltip");
		})
	}	
}

function ToggleLB(){
	let state = $('#BoardContainer');
	if (state.style.opacity == '0.0' || state.style.opacity == null){
		Game.EmitSound( "ui.match_open" );
		state.style.transitionDuration = '0s';
		state.style.transform = 'translateX(-400px) translateY(-150px)';
		state.style.visibility = "visible";
		state.style.transitionDuration = '0.4s';
		state.style.opacity = '1.0';
		state.style.transform = 'none';
	}
	else{
		Game.EmitSound( "ui.match_close" );
		state.style.transitionDuration = '0.25s';
		state.style.opacity = '0.0';
		state.style.transform = 'translateX(200px) translateY(150px)';
		$.Schedule(0.25, CollapseLB);
	}
}

function CollapseLB() {
	$('#BoardContainer').style.visibility = "collapse";
}

function OnDataLoaded() {
	const data = CustomNetTables.GetTableValue("server_data", "leaderboard");

	if (data == null) {
		$.Schedule(0.2, OnDataLoaded);
		return;
	}

	LEADER_BOARD = data;
	$.Schedule(0.5, AddLbButton);
	let counter = 1;

	let pCount = {};

	for (var i = 0; i < 5; i++) {
		pCount[i] = CustomNetTables.GetTableValue("local_data", "localboard"+i.toString());
	}
	for (var i = 1; i < 11; i++) {
		if (data[i.toString()] != null){
			AddPlayer(counter, data[i.toString()]['steamid'], data[i.toString()]['points'], data[i.toString()]['wins'], data[i.toString()]['losses']);
			counter++;
			for (var j = 0; j < 5; j++) {
				if (pCount[j] != null) {
					if (data[i.toString()]['steamid'] == pCount[j]['steamid']) {
						delete pCount[j];
					}
				}
			}
		}
	}
	for (var i = 0; i < 5; i++) {
		if (pCount[i] != null) {
			AddPlayer("??", pCount[i]['steamid'], pCount[i]['points'], pCount[i]['wins'], pCount[i]['losses']);
			counter++;
		}
	}
}



(function() {
	//CustomNetTables.SubscribeNetTableListener("server_data", OnDataLoaded);
	GameEvents.Subscribe( "ReloadLeaderboards", OnDataLoaded);

	$.Schedule(0.1, LeaderboardSetup);
})();

function LeaderboardSetup() {
    if (Game.GetState() === DOTA_GameState.DOTA_GAMERULES_STATE_PRE_GAME) {
        $.Schedule(0.5, OnDataLoaded);
    }
    else {
        $.Schedule(0.1, LeaderboardSetup);
    }
}