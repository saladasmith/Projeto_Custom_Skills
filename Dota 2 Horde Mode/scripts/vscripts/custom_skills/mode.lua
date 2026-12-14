-- Escolha do modo Custom Skills (somente o host).
-- Teste inicial: o host digita no chat "-customskills" ou "-original".
-- Padrao: Original. Quando o painel do Panorama estiver pronto, o comando sera substituido por ele.
-- "-testeskills" aplica a lista de teste ao heroi do host (somente no modo Custom Skills).

require('custom_skills/apply')

HORDE_HOST_ACCOUNT_ID = 67855589

function GameMode:InitCustomSkillsMode()
    self.customSkillsEnabled = false
    ListenToGameEvent("player_chat", Dynamic_Wrap(GameMode, "OnHordeModeChat"), self)
    print("[CustomSkills] Modo inicial: Original")
end

function GameMode:IsCustomSkillsEnabled()
    return self.customSkillsEnabled == true
end

function GameMode:IsHordeHost(playerID)
    return PlayerResource:GetSteamAccountID(playerID) == HORDE_HOST_ACCOUNT_ID
end

-- A troca de modo so vale antes da partida comecar (setup e selecao de herois)
function GameMode:CanChangeHordeMode()
    local state = GameRules:State_Get()
    return state == DOTA_GAMERULES_STATE_CUSTOM_GAME_SETUP or state == DOTA_GAMERULES_STATE_HERO_SELECTION
end

function GameMode:SetCustomSkillsMode(enabled)
    self.customSkillsEnabled = enabled
    print("[CustomSkills] Modo definido: " .. (enabled and "Custom Skills" or "Original"))
end

function GameMode:OnHordeModeChat(params)
    local sMessage = string.lower(params.text or "")
    sMessage = sMessage:match("^%s*(.-)%s*$")

    if sMessage == "-testeskills" then
        if not GameMode:IsHordeHost(params.playerid) then
            print("[CustomSkills] Teste ignorado: quem digitou nao e o host.")
            return
        end
        if not GameMode:IsCustomSkillsEnabled() then
            print("[CustomSkills] Teste ignorado: modo Original ativo.")
            return
        end
        local hero = PlayerResource:GetSelectedHeroEntity(params.playerid)
        GameMode:ApplyCustomSkills(hero, CUSTOM_SKILLS_TEST_LIST)
        return
    end

    if sMessage ~= "-customskills" and sMessage ~= "-original" then
        return
    end

    if not GameMode:IsHordeHost(params.playerid) then
        print("[CustomSkills] Comando ignorado: quem digitou nao e o host.")
        return
    end

    if not GameMode:CanChangeHordeMode() then
        print("[CustomSkills] Comando ignorado: a partida ja comecou.")
        return
    end

    GameMode:SetCustomSkillsMode(sMessage == "-customskills")
end
