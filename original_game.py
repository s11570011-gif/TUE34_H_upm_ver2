import random

# 遊戲基本設定
START = 0
END = 30

players = [
    {"name": "玩家 1", "position": START},
    {"name": "玩家 2", "position": START}
]

# 產生第一組密碼
password = random.randint(1, 100)

# 初始猜測範圍
lower = 1
upper = 100

current_player = 0


# 顯示遊戲地圖
def show_map():
    print("\n========== 遊戲地圖 ==========")

    for player in players:
        print(f"\n{player['name']}：")

        for i in range(END + 1):
            if i == player["position"]:
                print(" P ", end="")
            else:
                print(" . ", end="")

        print(f"\n目前位置：{player['position']}")

    print("==============================")


# 計算前進格數
def calculate_steps(difference):
    if difference == 0:
        return 5
    elif difference <= 5:
        return 4
    elif difference <= 10:
        return 3
    elif difference <= 20:
        return 2
    elif difference <= 35:
        return 1
    else:
        return 0


# 遊戲開始
print("================================")
print("🎮 雙人終極密碼闖關遊戲")
print("================================")
print("起點：第 0 格")
print("終點：第 30 格")
print("猜中密碼可以前進 5 格！")
print("猜中後如果沒有人獲勝，就更換新密碼！")
print("================================")


# 遊戲主迴圈
while True:

    show_map()

    player = players[current_player]

    print(f"\n輪到 {player['name']}！")
    print(f"目前密碼範圍：{lower}～{upper}")

    # 輸入猜測數字
    try:
        guess = int(input("請輸入猜測數字："))

        if guess < lower or guess > upper:
            print(f"請輸入 {lower}～{upper} 之間的數字！")
            continue

    except ValueError:
        print("請輸入有效的整數！")
        continue

    # 計算差距
    difference = abs(password - guess)

    # 判斷猜測結果
    if guess < password:
        print("密碼比你猜的數字大！")
        lower = guess + 1

    elif guess > password:
        print("密碼比你猜的數字小！")
        upper = guess - 1

    else:
        print("\n🎉 恭喜猜中密碼！")

    # 計算前進步數
    steps = calculate_steps(difference)
    print(f"本回合前進：{steps} 格")

    # 更新玩家位置
    player["position"] += steps
    player["position"] = min(player["position"], END)

    print(f"{player['name']} 現在位於第 {player['position']} 格")

    # 判斷是否有人獲勝
    if player["position"] >= END:
        print("\n================================")
        print(f"🏆 恭喜 {player['name']} 獲得勝利！")
        print("================================")
        break

    # 猜中後更換新密碼
    if difference == 0:

        print("\n目前還沒有人抵達終點！")
        print("🔄 系統正在產生新的密碼...")

        password = random.randint(1, 100)

        # 重設猜測範圍
        lower = 1
        upper = 100

        print("新密碼已產生！")
        print("新的猜測範圍：1～100")
        print("請繼續闖關！")

    # 換下一位玩家
    current_player = (current_player + 1) % 2


print("\n最終遊戲地圖：")
show_map()

print("\n本局遊戲結束！")
