-- 포새이큰 라이크 (로블록스) - 서버 스크립트
-- 위치: ServerScriptService 안의 "Script" (이름은 GameServer)
-- 규칙: 먼저 들어온 사람이 킬러, 나머지는 생존자. 킬러가 나가면 다음 사람이 킬러.
--       혼자 있을 때는 도망 다니는 봇을 때리며 연습할 수 있어요.

local Players = game:GetService("Players")
local Teams = game:GetService("Teams")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Debris = game:GetService("Debris")
local RunService = game:GetService("RunService")

local CONFIG = {
	BotCount = 3,            -- 봇 수 (0이면 봇 없음)
	GenerateMap = true,      -- true면 베이스플레이트 위에 벽을 자동으로 만들어요
	MapHalf = 120,           -- 맵 반지름(스터드)

	KillerSpeed = 17,
	SurvivorSpeed = 14,
	DashSpeed = 48,
	DashTime = 0.3,
	DashCooldown = 5,

	AttackCooldown = 1.1,
	AttackDelay = 0.18,      -- 휘두르고 이 시간 뒤에 맞아요
	AttackRange = 9,         -- 스터드
	AttackDot = 0.5,         -- 앞쪽 각도 (1에 가까울수록 좁아요)
	Damage = 34,
	HitBoostTime = 1.5,      -- 맞은 뒤 잠깐 빨라져요
	RespawnTime = 6,
	BotRespawnTime = 5,
}

Players.RespawnTime = CONFIG.RespawnTime

-- ===== 리모트 이벤트 =====
local function makeRemote(name)
	local r = ReplicatedStorage:FindFirstChild(name)
	if not r then
		r = Instance.new("RemoteEvent")
		r.Name = name
		r.Parent = ReplicatedStorage
	end
	return r
end
local AttackRemote = makeRemote("FK_Attack")      -- 클라 -> 서버: 공격
local DashRemote = makeRemote("FK_Dash")          -- 클라 -> 서버: 돌진
local FeedbackRemote = makeRemote("FK_Feedback")  -- 서버 -> 클라: "hit"(킬러가 맞힘) / "hurt"(내가 맞음)

-- ===== 팀 =====
local killerTeam = Instance.new("Team")
killerTeam.Name = "킬러"
killerTeam.TeamColor = BrickColor.new("Bright red")
killerTeam.AutoAssignable = false
killerTeam.Parent = Teams
local survivorTeam = Instance.new("Team")
survivorTeam.Name = "생존자"
survivorTeam.TeamColor = BrickColor.new("Bright blue")
survivorTeam.AutoAssignable = false
survivorTeam.Parent = Teams

-- ===== 맵 =====
if CONFIG.GenerateMap then
	local folder = Instance.new("Folder")
	folder.Name = "FK_Map"
	folder.Parent = workspace
	local rng = Random.new(1234)
	local H = CONFIG.MapHalf
	for i = 1, 26 do
		local p = Instance.new("Part")
		p.Anchored = true
		p.Material = Enum.Material.Concrete
		p.Color = Color3.fromRGB(74, 58, 58)
		local long = rng:NextInteger(18, 46)
		local horizontal = rng:NextNumber() < 0.5
		p.Size = horizontal and Vector3.new(long, 14, 2) or Vector3.new(2, 14, long)
		p.Position = Vector3.new(rng:NextInteger(-H + 15, H - 15), 7, rng:NextInteger(-H + 15, H - 15))
		if p.Position.Magnitude < 14 then p.Position += Vector3.new(30, 0, 0) end -- 시작 지점은 비워 둬요
		p.Parent = folder
	end
	for i = 1, 14 do
		local p = Instance.new("Part")
		p.Anchored = true
		p.Material = Enum.Material.Wood
		p.Color = Color3.fromRGB(90, 70, 48)
		p.Size = Vector3.new(5, 5, 5)
		p.Position = Vector3.new(rng:NextInteger(-H + 10, H - 10), 2.5, rng:NextInteger(-H + 10, H - 10))
		if p.Position.Magnitude < 14 then p.Position += Vector3.new(0, 0, 30) end
		p.Parent = folder
	end
	-- 바깥 벽
	for _, d in ipairs({ { 0, -H - 1, H * 2 + 4, 2 }, { 0, H + 1, H * 2 + 4, 2 }, { -H - 1, 0, 2, H * 2 + 4 }, { H + 1, 0, 2, H * 2 + 4 } }) do
		local p = Instance.new("Part")
		p.Anchored = true
		p.Color = Color3.fromRGB(46, 46, 56)
		p.Size = Vector3.new(d[3], 20, d[4])
		p.Position = Vector3.new(d[1], 10, d[2])
		p.Parent = folder
	end
end

-- ===== 역할 =====
local killer = nil
local joinOrder = {}

local function isKiller(plr) return plr ~= nil and plr == killer end

local function makeKnife()
	local tool = Instance.new("Tool")
	tool.Name = "칼"
	tool.CanBeDropped = false
	tool.RequiresHandle = true
	local h = Instance.new("Part")
	h.Name = "Handle"
	h.Size = Vector3.new(0.3, 0.3, 3.2)
	h.Material = Enum.Material.Metal
	h.Color = Color3.fromRGB(190, 190, 200)
	h.Parent = tool
	return tool
end

local function applyRoleLook(plr, char)
	local hum = char:WaitForChild("Humanoid", 5)
	local backpack = plr:WaitForChild("Backpack", 5)
	if not hum or not backpack then return end
	for _, c in ipairs(char:GetChildren()) do
		if c.Name == "FK_Highlight" then c:Destroy() end
	end
	if isKiller(plr) then
		hum.WalkSpeed = CONFIG.KillerSpeed
		hum.DisplayName = "🔪 " .. plr.DisplayName
		local hl = Instance.new("Highlight")
		hl.Name = "FK_Highlight"
		hl.FillTransparency = 1
		hl.OutlineColor = Color3.fromRGB(255, 40, 40)
		hl.DepthMode = Enum.HighlightDepthMode.Occluded
		hl.Parent = char
		if not backpack:FindFirstChild("칼") and not char:FindFirstChild("칼") then
			makeKnife().Parent = backpack
		end
		task.defer(function()
			local knife = backpack:FindFirstChild("칼")
			if knife and hum.Health > 0 then hum:EquipTool(knife) end
		end)
	else
		hum.WalkSpeed = CONFIG.SurvivorSpeed
		hum.DisplayName = plr.DisplayName
		local knife = backpack:FindFirstChild("칼") or char:FindFirstChild("칼")
		if knife then knife:Destroy() end
	end
end

local function setRole(plr)
	plr:SetAttribute("Role", isKiller(plr) and "Killer" or "Survivor")
	plr.Team = isKiller(plr) and killerTeam or survivorTeam
end

local function assignKiller(newKiller)
	killer = newKiller
	for _, p in ipairs(Players:GetPlayers()) do
		setRole(p)
		if p.Character then applyRoleLook(p, p.Character) end
	end
end

Players.PlayerAdded:Connect(function(plr)
	table.insert(joinOrder, plr)
	if killer == nil then
		assignKiller(plr)
	else
		setRole(plr)
	end
	plr.CharacterAdded:Connect(function(char)
		setRole(plr)
		applyRoleLook(plr, char)
	end)
end)

Players.PlayerRemoving:Connect(function(plr)
	for i, p in ipairs(joinOrder) do
		if p == plr then table.remove(joinOrder, i) break end
	end
	if killer == plr then
		killer = nil
		local nextKiller = joinOrder[1]
		if nextKiller then assignKiller(nextKiller) end
	end
end)

-- 스튜디오에서 이미 들어와 있는 플레이어 처리
for _, p in ipairs(Players:GetPlayers()) do
	table.insert(joinOrder, p)
	if killer == nil then killer = p end
end
for _, p in ipairs(Players:GetPlayers()) do
	setRole(p)
	p.CharacterAdded:Connect(function(char) setRole(p) applyRoleLook(p, char) end)
	if p.Character then applyRoleLook(p, p.Character) end
end

-- ===== 공격 / 돌진 =====
local lastAttack = {}
local lastDash = {}
local botsFolder = Instance.new("Folder")
botsFolder.Name = "FK_Bots"
botsFolder.Parent = workspace

local function targetsFor(plr)
	local list = {}
	for _, p in ipairs(Players:GetPlayers()) do
		if p ~= plr and p.Character and not isKiller(p) then table.insert(list, { model = p.Character, player = p }) end
	end
	for _, b in ipairs(botsFolder:GetChildren()) do table.insert(list, { model = b }) end
	return list
end

local function boost(hum)
	-- 맞으면 잠깐 빨라져요 (클라이언트 달리기 계산과 함께 쓰려고 속성으로 알려줘요)
	hum:SetAttribute("Boost", true)
	task.delay(CONFIG.HitBoostTime, function()
		if hum.Parent then hum:SetAttribute("Boost", nil) end
	end)
end

AttackRemote.OnServerEvent:Connect(function(plr)
	if not isKiller(plr) then return end
	local char = plr.Character
	local hum = char and char:FindFirstChildOfClass("Humanoid")
	local root = char and char:FindFirstChild("HumanoidRootPart")
	if not hum or hum.Health <= 0 or not root then return end
	local now = os.clock()
	if lastAttack[plr] and now - lastAttack[plr] < CONFIG.AttackCooldown then return end
	lastAttack[plr] = now

	task.delay(CONFIG.AttackDelay, function()
		if not root.Parent or hum.Health <= 0 then return end
		local look = root.CFrame.LookVector
		local hitAny = false
		for _, t in ipairs(targetsFor(plr)) do
			local th = t.model:FindFirstChildOfClass("Humanoid")
			local tr = t.model:FindFirstChild("HumanoidRootPart")
			if th and tr and th.Health > 0 then
				local d = tr.Position - root.Position
				local flat = Vector3.new(d.X, 0, d.Z)
				local dist = flat.Magnitude
				if dist < CONFIG.AttackRange and (dist < 2 or flat.Unit:Dot(Vector3.new(look.X, 0, look.Z).Unit) > CONFIG.AttackDot) then
					th:TakeDamage(CONFIG.Damage)
					boost(th)
					hitAny = true
					if t.player then FeedbackRemote:FireClient(t.player, "hurt") end
				end
			end
		end
		if hitAny then FeedbackRemote:FireClient(plr, "hit") end
		-- 휘두르는 이펙트
		local slash = Instance.new("Part")
		slash.Anchored = true
		slash.CanCollide = false
		slash.Material = Enum.Material.Neon
		slash.Color = Color3.fromRGB(255, 70, 70)
		slash.Transparency = 0.35
		slash.Size = Vector3.new(7, 0.2, 6)
		slash.CFrame = root.CFrame * CFrame.new(0, 0.5, -5)
		slash.Parent = workspace
		Debris:AddItem(slash, 0.12)
	end)
end)

DashRemote.OnServerEvent:Connect(function(plr)
	if not isKiller(plr) then return end
	local char = plr.Character
	local hum = char and char:FindFirstChildOfClass("Humanoid")
	if not hum or hum.Health <= 0 then return end
	local now = os.clock()
	if lastDash[plr] and now - lastDash[plr] < CONFIG.DashCooldown then return end
	lastDash[plr] = now
	hum.WalkSpeed = CONFIG.DashSpeed
	task.delay(CONFIG.DashTime, function()
		if hum.Parent then hum.WalkSpeed = CONFIG.KillerSpeed end
	end)
end)

Players.PlayerRemoving:Connect(function(plr)
	lastAttack[plr] = nil
	lastDash[plr] = nil
end)

-- ===== 봇 (혼자 연습용) =====
local function randomSpot()
	local H = CONFIG.MapHalf - 12
	return Vector3.new(math.random(-H, H), 6, math.random(-H, H))
end

local function spawnBot(index)
	local ok, model = pcall(function()
		return Players:CreateHumanoidModelFromDescription(Instance.new("HumanoidDescription"), Enum.HumanoidRigType.R15)
	end)
	if not ok or not model then
		warn("[포새이큰] 봇을 만들지 못했어요: ", model)
		return
	end
	model.Name = "봇 " .. index
	model.Parent = botsFolder
	model:PivotTo(CFrame.new(randomSpot()))
	local hum = model:FindFirstChildOfClass("Humanoid")
	hum.DisplayName = "봇 " .. index
	hum.WalkSpeed = 10
	hum.Died:Connect(function()
		task.delay(CONFIG.BotRespawnTime, function()
			model:Destroy()
			spawnBot(index)
		end)
	end)
end

local function killerRoot()
	if killer and killer.Character then
		local r = killer.Character:FindFirstChild("HumanoidRootPart")
		local h = killer.Character:FindFirstChildOfClass("Humanoid")
		if r and h and h.Health > 0 then return r end
	end
	return nil
end

local wanderTarget = {}
task.spawn(function()
	for i = 1, CONFIG.BotCount do spawnBot(i) task.wait(0.3) end
	while true do
		task.wait(0.3)
		local kr = killerRoot()
		for _, b in ipairs(botsFolder:GetChildren()) do
			local hum = b:FindFirstChildOfClass("Humanoid")
			local root = b:FindFirstChild("HumanoidRootPart")
			if hum and root and hum.Health > 0 then
				local boosted = hum:GetAttribute("Boost") and 1.4 or 1
				if kr then
					local away = root.Position - kr.Position
					local dist = away.Magnitude
					if dist < 70 then
						local dir = (Vector3.new(away.X, 0, away.Z)).Unit
						-- 옆으로 살짝 꺾어서 벽에 막혀도 돌아가게
						local side = Vector3.new(-dir.Z, 0, dir.X) * (math.random() < 0.5 and 0.6 or -0.6)
						local target = root.Position + (dir + side).Unit * 40
						local H = CONFIG.MapHalf - 6
						target = Vector3.new(math.clamp(target.X, -H, H), target.Y, math.clamp(target.Z, -H, H))
						hum.WalkSpeed = (dist < 30 and 19 or 15) * boosted
						hum:MoveTo(target)
						continue
					end
				end
				hum.WalkSpeed = 10 * boosted
				local wt = wanderTarget[b]
				if not wt or (wt - root.Position).Magnitude < 5 or math.random() < 0.05 then
					wt = randomSpot()
					wanderTarget[b] = wt
				end
				hum:MoveTo(wt)
			end
		end
	end
end)

print("[포새이큰] 서버 준비 완료 - 먼저 들어온 사람이 킬러예요")
