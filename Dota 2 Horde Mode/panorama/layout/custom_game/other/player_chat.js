$.Schedule(1, () => CreateVoiceLineMessage({PlayerID: 0, textData: ""}))
$.Schedule(1.5, () => CreateVoiceLineMessage({PlayerID: 1, textData: ""}))
$.Schedule(2, () => CreateVoiceLineMessage({PlayerID: 4, textData: ""}))

/*****************************************************************************/

function CreateVoiceLineMessage(event) {
    if (event.PlayerID < 0) return;

	let message_panel = NewChatLine();
    const playerInfo = Game.GetPlayerInfo(event.PlayerID);
    let player_name = GameUI.CustomUIConfig().player_fullnames[event.PlayerID];
    let text = `<font color='${GetRealPlayerColor(event.PlayerID)}'>${player_name}</font>: `;
    
    $.CreatePanel("Panel", message_panel, "", { class: "HeroBadge PlusHeroBadgeIconSmall", selectionpos: "auto" });

    const heroIcon = $.CreatePanel("Image", message_panel, "", { class: "HeroIcon", selectionpos: "auto" });
    heroIcon.SetImage("file://{images}/heroes/" + playerInfo.player_selected_hero + ".png");

	text += event.textData.replace(/%%\d*(.+?)%%/g, (_, token) => $.Localize(token)); 


    let real_text = $.CreatePanel("Label", message_panel, "", {
		class: "ChatLine",
		html: "true",
	});

    real_text.style.width = "fit-children";
    real_text.style.verticalAlign = "top"
    real_text.text = text;

    let chatwheel_message = $.CreatePanel("DOTAChatWheelMessage", message_panel, "ChatWheel_Custom");

    $.Schedule(1/144, () => {
        chatwheel_message.AddClass("HasSource");
        chatwheel_message.AddClass("HasSound");
        chatwheel_message.AddClass("HasTranslation");
        chatwheel_message.SetDialogVariable("source", "AMS");
        chatwheel_message.SetDialogVariable("text", "chinese stuff lmao");
        chatwheel_message.SetDialogVariable("translation", "cute translation hehe");
        chatwheel_message.SetAttributeString("vertical-align", "top");
    }) 
}

/*****************************************************************************/

function NewChatLine() {
	let chat_panel = FindDotaHudElement("ChatLinesPanel");

	let chat_line = $.CreatePanel("Panel", chat_panel, "", {
		class: "ChatLine",
		html: "true",
		selectionpos: "auto",
		hittest: "false",
		hittestchildren: "false",
	});

	chat_line.style.flowChildren = "right";
	chat_line.style.color = "#faeac9";
    chat_line.SetAttributeString("ChatTime", Game.GetGameTime().toFixed(3));

	return chat_line;
}

/*****************************************************************************/

(function() {
    GameEvents.Subscribe("PlayerChat:NewChat", NewMessageWithData);
    RequestAllGuildNames();
})();