"""Core rules for Ultimate Password Monopoly."""
from __future__ import annotations

import random
import time
from threading import RLock


class GameEngine:
    START = 0
    END = 30

    def __init__(self, rng=None):
        self._rng = rng or random.Random()
        self._lock = RLock()
        self.reset()

    @staticmethod
    def calculate_steps(difference: int) -> int:
        if difference == 0:
            return 5
        if difference <= 5:
            return 4
        if difference <= 10:
            return 3
        if difference <= 20:
            return 2
        if difference <= 35:
            return 1
        return 0

    def reset(self):
        with getattr(self, "_lock", RLock()):
            self.players = [
                {"name": "玩家 1", "position": self.START},
                {"name": "玩家 2", "position": self.START},
            ]
            self.password = self._rng.randint(2, 99)
            self.lower = 1
            self.upper = 100
            self.current_player = 0
            self.turn_count = 0
            self.started_at = time.time()
            self.finished = False
            self.winner = None
            self.history = []
            self.last_event = {"type": "start", "message": "遊戲開始！玩家 1 請猜數字。"}

    def get_public_state(self):
        with self._lock:
            return {
                "players": [dict(p) for p in self.players],
                "current_player": self.current_player,
                "lower": self.lower,
                "upper": self.upper,
                "turn_count": self.turn_count,
                "elapsed_seconds": max(0, int(time.time() - self.started_at)),
                "finished": self.finished,
                "winner": self.winner,
                "history": list(self.history[-8:]),
                "last_event": dict(self.last_event),
                "end": self.END,
            }

    def guess(self, guess: int):
        with self._lock:
            if self.finished:
                return {"ok": False, "error": "本局遊戲已結束，請重新開始。"}, 409
            # The lower and upper values are exclusive boundaries. The secret
            # is always selected from 2..99, so players must guess strictly
            # between the current boundaries.
            min_guess = self.lower + 1
            max_guess = self.upper - 1
            if min_guess > max_guess or not min_guess <= guess <= max_guess:
                if min_guess > max_guess:
                    message = "目前沒有可猜的數字，請重新開始遊戲。"
                else:
                    message = f"請輸入 {min_guess}～{max_guess} 之間的數字（不包含邊界）。"
                return {"ok": False, "error": message}, 400

            player = self.players[self.current_player]
            difference = abs(self.password - guess)
            steps = self.calculate_steps(difference)
            old_position = player["position"]

            if guess < self.password:
                hint = "密碼比你猜的數字大！"
                self.lower = guess
                event_type = "higher"
            elif guess > self.password:
                hint = "密碼比你猜的數字小！"
                self.upper = guess
                event_type = "lower"
            else:
                hint = "恭喜猜中密碼！"
                event_type = "correct"

            player["position"] = min(self.END, player["position"] + steps)
            self.turn_count += 1
            moved = player["position"] - old_position
            message = f"{player['name']}：{hint} 前進 {moved} 格。"
            record = {
                "turn": self.turn_count,
                "player": player["name"],
                "guess": guess,
                "hint": hint,
                "steps": moved,
                "position": player["position"],
            }
            self.history.append(record)

            if player["position"] >= self.END:
                self.finished = True
                self.winner = player["name"]
                event_type = "win"
                message = f"{player['name']} 抵達終點！獲得本場勝利！"
            else:
                if difference == 0:
                    self.password = self._rng.randint(2, 99)
                    self.lower, self.upper = 1, 100
                    message += " 已抽取新密碼，範圍重設為 1～100。"
                self.current_player = (self.current_player + 1) % 2
                message += f" 輪到玩家 {self.current_player + 1}。"

            self.last_event = {"type": event_type, "message": message, "player": player["name"], "guess": guess, "steps": moved}
            return {"ok": True, "result": {"hint": hint, "steps": moved}, "state": self.get_public_state()}, 200
