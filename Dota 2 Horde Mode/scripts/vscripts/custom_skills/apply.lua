-- Aplica 5 habilidades normais e 1 ultimate ao heroi de um jogador.
-- O mod usa os slots Ability1 a Ability6 (a 6a e a ultimate).
-- Talentos (special_bonus_*) nao sao mexidos.

CUSTOM_SKILLS_SLOT_COUNT = 6

-- Lista de teste (5 normais + ultimate). Sera trocada pela escolha dos jogadores.
CUSTOM_SKILLS_TEST_LIST = {
    "pudge_meat_hook",
    "sven_storm_bolt",
    "crystal_maiden_frostbite",
    "zuus_arc_lightning",
    "axe_berserkers_call",
    "lion_finger_of_death",
}

function GameMode:ApplyCustomSkills(hero, skillNames)
    if not hero or hero:IsNull() then
        print("[CustomSkills] Heroi invalido.")
        return false
    end

    if #skillNames ~= CUSTOM_SKILLS_SLOT_COUNT then
        print("[CustomSkills] A lista precisa ter " .. CUSTOM_SKILLS_SLOT_COUNT .. " habilidades.")
        return false
    end

    -- Guarda os nomes atuais antes de remover, para nao mexer em indices no meio
    local currentNames = {}
    for i = 0, CUSTOM_SKILLS_SLOT_COUNT - 1 do
        local ab = hero:GetAbilityByIndex(i)
        if ab then
            local name = ab:GetAbilityName()
            if not string.find(name, "special_bonus") then
                table.insert(currentNames, name)
            end
        end
    end

    for _, name in ipairs(currentNames) do
        hero:RemoveAbility(name)
    end

    for _, name in ipairs(skillNames) do
        local ab = hero:AddAbility(name)
        if ab then
            ab:SetLevel(1)
        else
            print("[CustomSkills] Falha ao adicionar: " .. name)
        end
    end

    -- Mostra a ordem final dos slots no log, para conferir
    local ordem = {}
    for i = 0, CUSTOM_SKILLS_SLOT_COUNT - 1 do
        local ab = hero:GetAbilityByIndex(i)
        table.insert(ordem, i .. "=" .. (ab and ab:GetAbilityName() or "vazio"))
    end
    print("[CustomSkills] Slots aplicados: " .. table.concat(ordem, " | "))
    return true
end


-- Nomes das teclas em cada posicao (fixas pelo jogo; a habilidade e que muda de posicao)
CUSTOM_SKILLS_KEY_LABELS = { "Q", "W", "E", "T", "Y", "R" }

-- Escolha em andamento do host: slot 1..6 -> nome da habilidade
function GameMode:GetHordeSelection()
    self.hordeSelection = self.hordeSelection or {}
    return self.hordeSelection
end

function GameMode:SetHordeSkillSlot(slot, name)
    if not slot or slot < 1 or slot > CUSTOM_SKILLS_SLOT_COUNT then
        print("[CustomSkills] Posicao invalida: use 1 a " .. CUSTOM_SKILLS_SLOT_COUNT .. ".")
        return false
    end
    self:GetHordeSelection()[slot] = name
    print("[CustomSkills] Posicao " .. slot .. " (" .. CUSTOM_SKILLS_KEY_LABELS[slot] .. ") = " .. name)
    return true
end

function GameMode:SwapHordeSkillSlots(a, b)
    if not a or not b or a < 1 or a > CUSTOM_SKILLS_SLOT_COUNT or b < 1 or b > CUSTOM_SKILLS_SLOT_COUNT then
        print("[CustomSkills] Posicoes invalidas para troca: use 1 a " .. CUSTOM_SKILLS_SLOT_COUNT .. ".")
        return false
    end
    if a == CUSTOM_SKILLS_SLOT_COUNT or b == CUSTOM_SKILLS_SLOT_COUNT then
        print("[CustomSkills] A ultimate (posicao 6, R) nao pode trocar de lugar.")
        return false
    end
    local sel = self:GetHordeSelection()
    sel[a], sel[b] = sel[b], sel[a]
    print("[CustomSkills] Trocadas posicoes " .. a .. " e " .. b .. ".")
    return true
end

function GameMode:ClearHordeSelection()
    self.hordeSelection = {}
    print("[CustomSkills] Escolha limpa.")
end

function GameMode:ApplyHordeSelection(hero)
    local sel = self:GetHordeSelection()
    local list = {}
    for i = 1, CUSTOM_SKILLS_SLOT_COUNT do
        if not sel[i] then
            print("[CustomSkills] Falta escolher a posicao " .. i .. " (" .. CUSTOM_SKILLS_KEY_LABELS[i] .. ").")
            return false
        end
        list[i] = sel[i]
    end
    return self:ApplyCustomSkills(hero, list)
end
