-- 포새이큰 라이크 (로블록스) - 클라이언트 스크립트
-- 위치: StarterPlayer > StarterPlayerScripts 안의 "LocalScript" (이름은 ClientHud)
-- 하는 일: 역할/체력/스태미나 화면, 생존자 달리기, 킬러 공격(클릭)·돌진(Shift), 맞았을 때 화면 효과

local Players = game:GetService("Players")
local RunService = game:GetService("RunService")
local UserInputService = game:GetService("UserInputService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local TweenService = game:GetService("TweenService")

local player = Players.LocalPlayer
local AttackRemote = ReplicatedStorage:WaitForChild("FK_Attack")
local DashRemote = ReplicatedStorage:WaitForChild("FK_Dash")
local FeedbackRemote = ReplicatedStorage:WaitForChild("FK_Feedback")

local SURVIVOR_SPEED, SPRINT_SPEED = 14, 20
local KILLER_DASH_CD = 5

-- ===== 화면 =====
local gui = Instance.new("ScreenGui")
gui.Name = "FK_Hud"
gui.ResetOnSpawn = false
gui.IgnoreGuiInset = true
gui.Parent = player:WaitForChild("PlayerGui")

local function label(text, pos, size, anchor)
	local l = Instance.new("TextLabel")
	l.BackgroundTransparency = 1
	l.Position = pos
	l.Size = size
	l.AnchorPoint = anchor or Vector2.new(0, 0)
	l.Font = Enum.Font.GothamBold
	l.TextSize = 20
	l.TextColor3 = Color3.new(1, 1, 1)
	l.TextStrokeTransparency = 0.4
	l.TextXAlignment = Enum.TextXAlignment.Left
	l.Text = text
	l.Parent = gui
	return l
end

local roleLabel = label("", UDim2.new(0, 16, 0, 12), UDim2.new(0, 460, 0, 60))
roleLabel.TextYAlignment = Enum.TextYAlignment.Top
roleLabel.RichText = true
local skillLabel = label("", UDim2.new(1, -16, 1, -16), UDim2.new(0, 300, 0, 30), Vector2.new(1, 1))
skillLabel.TextXAlignment = Enum.TextXAlignment.Right

local function bar(color, yOffset)
	local back = Instance.new("Frame")
	back.Size = UDim2.new(0, 260, 0, 14)
	back.Position = UDim2.new(0, 16, 1, yOffset)
	back.BackgroundColor3 = Color3.fromRGB(0, 0, 0)
	back.BackgroundTransparency = 0.45
	back.BorderSizePixel = 0
	back.Parent = gui
	Instance.new("UICorner", back).CornerRadius = UDim.new(0, 7)
	local fill = Instance.new("Frame")
	fill.Size = UDim2.new(1, 0, 1, 0)
	fill.BackgroundColor3 = color
	fill.BorderSizePixel = 0
	fill.Parent = back
	Instance.new("UICorner", fill).CornerRadius = UDim.new(0, 7)
	return back, fill
end
local hpBack, hpFill = bar(Color3.fromRGB(220, 50, 50), -50)
local stBack, stFill = bar(Color3.fromRGB(240, 200, 60), -28)

local flash = Instance.new("Frame")
flash.Size = UDim2.new(1, 0, 1, 0)
flash.BackgroundColor3 = Color3.fromRGB(255, 0, 0)
flash.BackgroundTransparency = 1
flash.BorderSizePixel = 0
flash.Parent = gui

local hitMark = label("HIT!", UDim2.new(0.5, 0, 0.42, 0), UDim2.new(0, 200, 0, 50), Vector2.new(0.5, 0.5))
hitMark.TextSize = 36
hitMark.TextXAlignment = Enum.TextXAlignment.Center
hitMark.TextColor3 = Color3.fromRGB(255, 70, 70)
hitMark.TextTransparency = 1
hitMark.TextStrokeTransparency = 1

-- ===== 상태 =====
local stamina, exhausted = 100, 0
local dashReadyAt = 0
local shake = 0

local function role() return player:GetAttribute("Role") end

local function getHum()
	local c = player.Character
	return c and c:FindFirstChildOfClass("Humanoid")
end

-- ===== 입력 =====
UserInputService.InputBegan:Connect(function(input, processed)
	if processed then return end
	if role() ~= "Killer" then return end
	if input.UserInputType == Enum.UserInputType.MouseButton1 or input.UserInputType == Enum.UserInputType.Touch then
		AttackRemote:FireServer()
	elseif input.KeyCode == Enum.KeyCode.LeftShift or input.KeyCode == Enum.KeyCode.RightShift then
		if os.clock() >= dashReadyAt then
			dashReadyAt = os.clock() + KILLER_DASH_CD
			DashRemote:FireServer()
		end
	end
end)

-- ===== 서버가 알려 주는 효과 =====
FeedbackRemote.OnClientEvent:Connect(function(kind)
	if kind == "hurt" then
		flash.BackgroundTransparency = 0.45
		TweenService:Create(flash, TweenInfo.new(0.5), { BackgroundTransparency = 1 }):Play()
		shake = 0.5
	elseif kind == "hit" then
		hitMark.TextTransparency = 0
		TweenService:Create(hitMark, TweenInfo.new(0.3), { TextTransparency = 1 }):Play()
		shake = 0.3
	end
end)

-- ===== 매 프레임 =====
RunService.RenderStepped:Connect(function(dt)
	local hum = getHum()
	local r = role()
	local isKiller = r == "Killer"

	if r == "Killer" then
		roleLabel.Text = '🔪 당신은 <font color="#ff5555">킬러</font>\n<font size="14">클릭: 공격 · Shift: 돌진</font>'
	else
		roleLabel.Text = '🏃 당신은 <font color="#66ccff">생존자</font>\n<font size="14">킬러에게서 도망쳐요 · Shift: 달리기</font>'
	end
	hpBack.Visible = not isKiller
	stBack.Visible = not isKiller

	if hum then
		hpFill.Size = UDim2.new(math.clamp(hum.Health / hum.MaxHealth, 0, 1), 0, 1, 0)
		-- 달리기 (생존자만)
		if not isKiller then
			local moving = hum.MoveDirection.Magnitude > 0.1
			local sprinting = moving and UserInputService:IsKeyDown(Enum.KeyCode.LeftShift) and stamina > 0 and exhausted <= 0
			if sprinting then
				stamina = math.max(0, stamina - 28 * dt)
				if stamina <= 0 then exhausted = 1.2 end
			else
				exhausted = math.max(0, exhausted - dt)
				stamina = math.min(100, stamina + (moving and 12 or 22) * dt)
			end
			local speed = sprinting and SPRINT_SPEED or SURVIVOR_SPEED
			if hum:GetAttribute("Boost") then speed = speed * 1.35 end
			hum.WalkSpeed = speed
		end
		-- 카메라 흔들림
		shake = math.max(0, shake - dt * 1.6)
		hum.CameraOffset = shake > 0 and Vector3.new((math.random() - 0.5) * shake, (math.random() - 0.5) * shake, 0) or Vector3.zero
	end
	stFill.Size = UDim2.new(stamina / 100, 0, 1, 0)

	if isKiller then
		local left = dashReadyAt - os.clock()
		skillLabel.Text = left > 0 and string.format("⚡ 돌진 %.1f초", left) or "⚡ 돌진 준비됨"
	else
		skillLabel.Text = ""
	end
end)
