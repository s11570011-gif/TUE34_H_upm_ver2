import unittest
from game.engine import GameEngine


class FixedRandom:
    def __init__(self, values):
        self.values = iter(values)
    def randint(self, a, b):
        value = next(self.values)
        assert a <= value <= b
        return value


class GameRulesTests(unittest.TestCase):
    def test_step_thresholds(self):
        expected = {0: 5, 1: 4, 5: 4, 6: 3, 10: 3, 11: 2, 20: 2, 21: 1, 35: 1, 36: 0, 99: 0}
        for difference, steps in expected.items():
            with self.subTest(difference=difference):
                self.assertEqual(GameEngine.calculate_steps(difference), steps)

    def test_hint_range_and_turn_rotation(self):
        game = GameEngine(rng=FixedRandom([50, 70]))
        result, status = game.guess(40)
        self.assertEqual(status, 200)
        self.assertEqual(result['result']['hint'], '密碼比你猜的數字大！')
        self.assertNotIn('difference', result['result'])
        self.assertNotIn('difference', result['state']['last_event'])
        self.assertNotIn('difference', result['state']['history'][-1])
        self.assertNotIn('password', result['state'])
        self.assertEqual(result['state']['lower'], 40)
        self.assertEqual(result['state']['current_player'], 1)
        self.assertNotIn('password', result['state'])

    def test_out_of_range_rejected_without_turn_change(self):
        game = GameEngine(rng=FixedRandom([50]))
        for invalid_guess in (1, 100, 101):
            result, status = game.guess(invalid_guess)
            self.assertEqual(status, 400)
            self.assertEqual(game.current_player, 0)
            self.assertEqual(game.turn_count, 0)

    def test_secret_is_never_an_endpoint(self):
        game = GameEngine(rng=FixedRandom([2, 99]))
        self.assertIn(game.password, range(2, 100))
        game.reset()
        self.assertIn(game.password, range(2, 100))

    def test_guesses_must_be_strictly_inside_current_bounds(self):
        game = GameEngine(rng=FixedRandom([50, 60]))
        result, status = game.guess(50)
        self.assertEqual(status, 200)
        # A new round has boundary values 1 and 100; endpoints are not guessable.
        for invalid_guess in (1, 100):
            rejected, rejected_status = game.guess(invalid_guess)
            self.assertEqual(rejected_status, 400)

    def test_correct_guess_resets_range_and_changes_player(self):
        game = GameEngine(rng=FixedRandom([50, 75]))
        result, status = game.guess(50)
        self.assertEqual(status, 200)
        self.assertEqual(result['result']['steps'], 5)
        self.assertNotIn('difference', result['result'])
        self.assertEqual(result['state']['lower'], 1)
        self.assertEqual(result['state']['upper'], 100)
        self.assertEqual(result['state']['current_player'], 1)
        self.assertEqual(result['state']['players'][0]['position'], 5)

    def test_first_to_30_wins_and_game_locks(self):
        game = GameEngine(rng=FixedRandom([50]))
        game.players[0]['position'] = 26
        result, status = game.guess(50)
        self.assertEqual(status, 200)
        self.assertTrue(result['state']['finished'])
        self.assertEqual(result['state']['winner'], '玩家 1')
        rejected, rejected_status = game.guess(50)
        self.assertEqual(rejected_status, 409)


if __name__ == '__main__':
    unittest.main()
