-- Escolha do modo Custom Skills (somente o host).
-- Comandos no chat (somente o host):
--   -customskills / -original       escolhe o modo (so antes da partida comecar)
--   -skill <posicao> <habilidade>   define a habilidade de uma posicao (1 a 6)
--   -troca <posicao> <posicao>      troca duas posicoes (as teclas nao mudam)
--   -aplicar                        aplica a escolha ao heroi do host
--   -limpar                         limpa a escolha
--   -testeskills                    aplica a lista de teste ao heroi
--   -testetroca                     aplica a lista de teste e troca as posicoes 1 e 3
-- Posicoes: 1=Q, 2=W, 3=E, 4=T, 5=Y, 6=R (ultimate)
-- Padrao: Original. Quando o painel do Panorama estiver pronto, estes comandos serao substituidos por ele.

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

    -- Modo: so o host, e so antes da partida comecar
    if sMessage == "-customskills" or sMessage == "-original" then
        if not GameMode:IsHordeHost(params.playerid) then
            print("[CustomSkills] Comando ignorado: quem digitou nao e o host.")
            return
        end
        if not GameMode:CanChangeHordeMode() then
            print("[CustomSkills] Comando ignorado: a partida ja comecou.")
            return
        end
        GameMode:SetCustomSkillsMode(sMessage == "-customskills")
        return
    end

    local cmd, a, b = sMessage:match("^%-(%a+)%s*(%S*)%s*(%S*)$")
    if not cmd then
        return
    end
    if cmd ~= "skill" and cmd ~= "troca" and cmd ~= "aplicar" and cmd ~= "limpar" and cmd ~= "testeskills" and cmd ~= "testetroca" then
        return
    end

    -- Demais comandos: so o host, so no modo Custom Skills
    if not GameMode:IsHordeHost(params.playerid) then
        print("[CustomSkills] Comando ignorado: quem digitou nao e o host.")
        return
    end
    if not GameMode:IsCustomSkillsEnabled() then
        print("[CustomSkills] Comando ignorado: modo Original ativo.")
        return
    end

    if cmd == "skill" then
        GameMode:SetHordeSkillSlot(tonumber(a), b)
    elseif cmd == "troca" then
        GameMode:SwapHordeSkillSlots(tonumber(a), tonumber(b))
    elseif cmd == "limpar" then
        GameMode:ClearHordeSelection()
    elseif cmd == "aplicar" then
        local hero = PlayerResource:GetSelectedHeroEntity(params.playerid)
        GameMode:ApplyHordeSelection(hero)
    elseif cmd == "testeskills" then
        local hero = PlayerResource:GetSelectedHeroEntity(params.playerid)
        GameMode:ApplyCustomSkills(hero, CUSTOM_SKILLS_TEST_LIST)
    elseif cmd == "testetroca" then
        -- Teste completo em um comando: aplica a lista e troca a posicao 1 com a 3
        local hero = PlayerResource:GetSelectedHeroEntity(params.playerid)
        GameMode:ApplyCustomSkills(hero, CUSTOM_SKILLS_TEST_LIST)
        local lista = {}
        for i, nome in ipairs(CUSTOM_SKILLS_TEST_LIST) do lista[i] = nome end
        lista[1], lista[3] = lista[3], lista[1]
        print("[CustomSkills] Teste de troca: posicao 1 e 3 trocadas.")
        GameMode:ApplyCustomSkills(hero, lista)
    end
end
