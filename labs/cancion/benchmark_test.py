import tempfile
import unittest
import wave
from pathlib import Path
from benchmark import collect_audio, duration, own_space, substitute

class BenchmarkTests(unittest.TestCase):
    def test_owner(self):
        self.assertEqual(own_space('dan/cancion-lab', 'Dan'), 'dan/cancion-lab')
        for bad in ('other/demo', 'https://dan.hf.space', '../x', 'dan/x/extra'):
            with self.assertRaises(ValueError):
                own_space(bad, 'dan')

    def test_template_values(self):
        self.assertEqual(substitute({'duration': '$SECONDS', 'lyrics': '$LYRICS', 'nested': ['$CAPTION']},
                                    {'$SECONDS': 30, '$LYRICS': 'Hola', '$CAPTION': 'pop'}),
                         {'duration': 30, 'lyrics': 'Hola', 'nested': ['pop']})

    def test_measurement(self):
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp) / 'test.wav'
            # Silent PCM fixture for file-validation tests; not music or demo audio.
            with wave.open(str(p), 'wb') as f:
                f.setnchannels(1); f.setsampwidth(2); f.setframerate(8000); f.writeframes(b'\0\0' * 8000)
            self.assertEqual(list(collect_audio({'audio': [str(p), 'missing.mp3']})), [p])
            self.assertEqual(duration(p), 1.0)

if __name__ == '__main__':
    unittest.main()
