import json
from pathlib import Path
import sys
import unittest


ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'scripts'))

from voice_pronunciation import PronunciationLexicon


class VoicePronunciationTest(unittest.TestCase):
    def setUp(self):
        lexicon = (ROOT / 'content/voice/pronunciation.v1.json').read_text(encoding='utf-8')
        self.lexicon = PronunciationLexicon(json.loads(lexicon))

    def test_amounts_and_digits_keep_their_context(self):
        cases = [
            ('Your total is COP 31,000.', 'Your total is thirty-one thousand Colombian pesos.'),
            ('Your total is EUR 5.20.', 'Your total is five euros and twenty cents.'),
            ('The fare is HKD 12.50.', 'The fare is twelve Hong Kong dollars and fifty cents.'),
            ('The fee is CAD 5.', 'The fee is five Canadian dollars.'),
            ('Room A or Room B?', 'Room ay or Room bee?'),
            ('Booking T42.', 'Booking tee four two.'),
            ('Zed in Canada, zee in the United States.', 'Zed in Canada, zee in the United States.'),
            ('Room 207 is ready.', 'Room two oh seven is ready.'),
            ('Call 504-555-0100.', 'Call five zero four, five five five, zero one zero zero.'),
            ('6.25 is more than 6.2.', 'six point two five is more than six point two.'),
        ]
        for authored, spoken in cases:
            with self.subTest(authored=authored):
                self.assertEqual(self.lexicon.normalize(authored, 'en-US'), spoken)

    def test_london_station_and_minutes(self):
        for locale, name in (('en-GB', 'ˈhəʊbən'), ('en-US', 'ˈhoʊbən')):
            with self.subTest(locale=locale):
                self.assertEqual(self.lexicon.phonemes('Holborn', locale, None, lambda text, _: text.strip()), name)
                self.assertEqual(self.lexicon.normalize('At 09:25.', locale), 'At nine twenty-five.')

    def test_paris_exchange_and_us_art_vocabulary(self):
        cases = {'Paris': 'pˈæɹɪs', 'Nina': 'nˈiːnə', 'Alex': 'ˈælɪks',
                 'sculpture': 'skˈʌlptʃɚ', 'Istanbul': 'ˌɪstænbˈuːl'}
        for word, expected in cases.items():
            with self.subTest(word=word):
                self.assertEqual(self.lexicon.phonemes(
                    word, 'en-US', None, lambda text, _: text.strip()), expected)
        self.assertEqual(self.lexicon.normalize('At 10:35.', 'en-US'), 'At ten thirty-five.')

    def test_dates_times_and_contractions(self):
        cases = [
            ('Room 207 is open at 12 p.m.', 'Room two oh seven is open at twelve P M.'),
            ('12 a.m. is midnight and 12 p.m. is noon.', 'twelve A M is midnight and twelve P M is noon.'),
            ("It's 12 p.m. We'll wait.", "It's twelve P M. We'll wait."),
            ('We meet at 17:05.', 'We meet at seventeen oh five.'),
            ('I’ll go on 2026-10-05.', "I'll go on October fifth, two thousand twenty-six."),
            ('She won’t leave.', "She won't leave."),
        ]
        for authored, spoken in cases:
            with self.subTest(authored=authored):
                self.assertEqual(self.lexicon.normalize(authored, 'en-US'), spoken)

    def test_letter_names_are_regional_and_scoped(self):
        self.assertEqual(self.lexicon.normalize('A, Z.', 'en-GB', 'spelling'), 'ay, zed.')
        self.assertEqual(self.lexicon.normalize('a, z.', 'en-GB', 'spelling'), 'ay, zed.')
        self.assertEqual(self.lexicon.normalize('Spell SAM.', 'en-US', 'spelling'), 'Spell ess ay em.')
        self.assertEqual(self.lexicon.normalize('Z', 'en-US'), 'zee')
        self.assertEqual(self.lexicon.normalize('A book.', 'en-US'), 'A book.')

    def test_heteronyms_need_explicit_context_when_isolated(self):
        for text in ('read', 'Live?', 'Close.', 'present', 'record'):
            with self.subTest(text=text), self.assertRaises(ValueError):
                self.lexicon.normalize(text, 'en-US')
        letter_transcript = lambda fragment, locale: fragment.strip()
        past = self.lexicon.phonemes('Read.', 'en-US', 'read.past', letter_transcript)
        present = self.lexicon.phonemes('Read.', 'en-US', 'read.present', letter_transcript)
        self.assertEqual(past, 'ɹɛd.')
        self.assertEqual(present, 'ɹiːd.')
        for word, noun, verb in (
            ('present', 'ˈpɹɛzənt', 'pɹɪˈzɛnt'),
            ('record', 'ˈɹɛkɔːd', 'ɹɪˈkɔːd'),
        ):
            with self.subTest(word=word):
                self.assertEqual(
                    self.lexicon.phonemes(word, 'en-GB', f'{word}.noun', letter_transcript), noun,
                )
                self.assertEqual(
                    self.lexicon.phonemes(word, 'en-GB', f'{word}.verb', letter_transcript), verb,
                )

    def test_decomposed_place_and_person_names(self):
        normalized = self.lexicon.normalize('Inês is in Belém.', 'en-US')
        self.assertEqual(normalized, 'Inês is in Belém.')
        phonemes = self.lexicon.phonemes(normalized, 'en-US', None, lambda fragment, locale: fragment.strip())
        self.assertEqual(phonemes, 'iˈnɛʃ is in bɛˈlɛŋ.')

    def test_clear_greeting_releases_t_only_when_requested(self):
        phrase = 'Nice to meet you'
        context = 'meet-you.clear-t'
        original = 'nˈaɪs tə mˈiːt juː'
        phonemize = lambda fragment, locale: original
        self.assertEqual(self.lexicon.normalize(phrase, 'en-US', context), phrase)
        self.assertEqual(self.lexicon.normalize(phrase, 'en-US'), phrase)
        self.assertEqual(self.lexicon.phonemes(phrase, 'en-US', None, phonemize), original)
        self.assertEqual(
            self.lexicon.phonemes(phrase, 'en-US', context, phonemize),
            'nˈaɪs tə mˈiːtʰ juː',
        )

    def test_only_sams_isolated_goodbye_uses_the_syllable_boundary(self):
        def phonemize(fragment, _):
            return fragment.strip()

        context = 'goodbye.isolated'
        text = self.lexicon.normalize('Goodbye', 'en-US', context)
        self.assertEqual(text, 'Goodbye')
        self.assertEqual(self.lexicon.phonemes(text, 'en-US', context, phonemize), 'ɡˌʊd bˈaɪ.')
        for phrase in ('goodbye', 'Bye', 'Goodbye, Sam.'):
            normalized = self.lexicon.normalize(phrase, 'en-US')
            self.assertEqual(self.lexicon.phonemes(normalized, 'en-US', None, phonemize), phrase)

    def test_place_examples_use_their_own_pronunciations(self):
        def phonemize(fragment, _):
            return fragment.strip()

        for text, context, expected in (
            ("Where's", 'wheres.isolated', 'wɛɹz.'),
            ('It is near the library.', 'library.near', 'ɪt ɪz nˈɪɹ ðə lˈaɪbɹˌɛɹiː.'),
        ):
            with self.subTest(text=text):
                normalized = self.lexicon.normalize(text, 'en-US', context)
                self.assertEqual(normalized, text)
                self.assertEqual(self.lexicon.phonemes(normalized, 'en-US', context, phonemize), expected)
        for text in ("Where's the bus stop?", "It's next to the library."):
            self.assertEqual(self.lexicon.phonemes(text, 'en-US', None, phonemize), text)

    def test_oleta_override_keeps_name_and_local_stress(self):
        phrase = 'Oleta River State Park.'
        context = 'oleta.place'
        self.assertEqual(self.lexicon.normalize(phrase, 'en-US', context), phrase)
        self.assertEqual(
            self.lexicon.phonemes(phrase, 'en-US', context, lambda fragment, _: fragment.strip()),
            'oʊlˈiːtə River State Park.',
        )

    def test_hong_kong_lines_preserve_places_letters_and_time(self):
        authored = 'Take the MTR from Kowloon to Central at 9:05 a.m. The Star Ferry leaves later.'
        normalized = self.lexicon.normalize(authored, 'en-US')
        self.assertEqual(
            normalized,
            'Take the MTR from Kowloon to Central at nine oh five A M. The Star Ferry leaves later.',
        )
        self.assertEqual(
            self.lexicon.phonemes(normalized, 'en-US', None, lambda fragment, _: fragment.strip()),
            'Take the ˌɛm tˌiː ˈɑɹ from kaʊlˈuːn to Central at nine oh five A M. The stˈɑɹ fˈɛɹi leaves later.',
        )

    def test_hong_kong_imperative_and_contracted_acronym(self):
        for text, context, expected in (
            ('Use the ramp.', 'use.verb', 'jˈuːz the ramp.'),
            ('The MTR’s open.', 'mtr.contraction', 'The ˌɛm tˌiː ˈɑɹz open.'),
        ):
            with self.subTest(text=text):
                normalized = self.lexicon.normalize(text, 'en-US', context)
                self.assertEqual(
                    self.lexicon.phonemes(normalized, 'en-US', context, lambda fragment, _: fragment.strip()),
                    expected,
                )


if __name__ == '__main__':
    unittest.main()
