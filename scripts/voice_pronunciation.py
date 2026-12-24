import datetime
import re
import unicodedata


SMALL_NUMBERS = (
    'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
    'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen',
    'seventeen', 'eighteen', 'nineteen',
)
TENS = ('', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety')
ORDINAL_ENDINGS = {
    'one': 'first', 'two': 'second', 'three': 'third', 'five': 'fifth',
    'eight': 'eighth', 'nine': 'ninth', 'twelve': 'twelfth', 'twenty': 'twentieth',
    'thirty': 'thirtieth',
}
MONTHS = (
    'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August',
    'September', 'October', 'November', 'December',
)
NUMBER_PATTERN = r'(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?'


def integer_words(value, british=False):
    if value < 20:
        return SMALL_NUMBERS[value]
    if value < 100:
        tens, units = divmod(value, 10)
        return TENS[tens] + (f'-{SMALL_NUMBERS[units]}' if units else '')
    for scale, unit in ((10**12, 'trillion'), (10**9, 'billion'), (10**6, 'million'),
                        (1000, 'thousand'), (100, 'hundred')):
        if value >= scale:
            whole, rest = divmod(value, scale)
            result = f'{integer_words(whole, british)} {unit}'
            if rest:
                joiner = ' and ' if british and rest < 100 else ' '
                result += joiner + integer_words(rest, british)
            return result
    raise ValueError(f'Number is outside the supported range: {value}')


def digit_words(text, zero='zero'):
    return ' '.join(zero if digit == '0' else SMALL_NUMBERS[int(digit)]
                    for digit in text if digit.isascii() and digit.isdigit())


def number_words(value, british):
    whole, _, fraction = value.replace(',', '').partition('.')
    result = integer_words(int(whole), british)
    if fraction:
        result += f' point {digit_words(fraction)}'
    return result


def ordinal_words(value, british):
    number = integer_words(value, british)
    prefix, separator, last = number.rpartition('-')
    return prefix + separator + ORDINAL_ENDINGS.get(last, f'{last}th')


class PronunciationLexicon:
    def __init__(self, definition):
        self.version = definition['version']
        self.letters = definition['letters']
        self.regional_letters = definition['regionalLetters']
        self.currencies = definition['currencies']
        self.contexts = definition['contextOverrides']
        self.proper_names = {key.casefold(): value for key, value in definition['properNames'].items()}
        codes = '|'.join(self.currencies)
        self.currency_pattern = re.compile(rf'\b({codes})\s+({NUMBER_PATTERN})\b')
        self.ambiguous_words = {
            entry['text'] for entry in self.contexts.values() if entry.get('requireContext', True)
        }

    def normalize(self, text, locale, context=None):
        text = unicodedata.normalize('NFC', text.strip()).replace('’', "'").replace('→', ', ')
        british = locale == 'en-GB'
        if context in self.contexts and not re.search(rf"\b{self.contexts[context]['text']}\b", text, re.I):
            raise ValueError(f'Pronunciation context {context} does not match {text!r}')
        if text.strip('.!?').casefold() in self.ambiguous_words and context not in self.contexts:
            raise ValueError(f'Pronunciation context required for isolated {text!r}')

        letters = {**self.letters, **self.regional_letters.get(locale, {})}
        if context == 'spelling' or text.strip('.!?') in letters:
            return re.sub(r'\b(?:[A-Z]+|[a-z])\b',
                          lambda match: ' '.join(letters[letter] for letter in match[0].upper()), text)
        if context == 'phone-number':
            return ', '.join(digit_words(group) for group in re.findall(r'[0-9]+', text))

        def currency(match):
            whole, _, fraction = match[2].replace(',', '').partition('.')
            unit, units, cent, cents = self.currencies[match[1]]
            amount = int(whole)
            result = f'{integer_words(amount, british)} {unit if amount == 1 else units}'
            if fraction and int(fraction):
                if len(fraction) > 2:
                    raise ValueError(f'Unsupported currency precision: {match[0]}')
                minor = int(fraction.ljust(2, '0'))
                result += f' and {integer_words(minor, british)} {cent if minor == 1 else cents}'
            return result

        def calendar_date(match):
            date = datetime.date.fromisoformat(match[0])
            month = MONTHS[date.month - 1]
            day = ordinal_words(date.day, british)
            year = integer_words(date.year, british)
            return f'{day} of {month}, {year}' if british else f'{month} {day}, {year}'

        def clock_time(match):
            hour = integer_words(int(match[1]), british)
            minutes = int(match[2] or 0)
            minute = '' if minutes == 0 else (
                f' oh {integer_words(minutes)}' if minutes < 10
                else f' {integer_words(minutes)}'
            )
            abbreviation = match[3] or match[4]
            period = f' {" ".join(abbreviation.replace(".", "").upper())}' if abbreviation else ''
            following = text[match.end():]
            # Keep the sentence break when the time abbreviation ends a sentence.
            # Conserva la pausa cuando la abreviatura de la hora termina una oración.
            sentence_end = not following or re.match(r"\s+(?:[A-Z][a-z]|[AI]')", following)
            full_stop = '.' if match[0].endswith('.') and sentence_end else ''
            return f'{hour}{minute}{period}{full_stop}'

        text = self.currency_pattern.sub(currency, text)
        text = re.sub(r'\b(Room )([A-D])\b', lambda m: m[1] + letters[m[2]], text)
        text = re.sub(r'\b([TLB])([0-9]{2})\b', lambda m: letters[m[1]] + ' ' + digit_words(m[2]), text)
        text = re.sub(r'\b[0-9]{4}-[0-9]{2}-[0-9]{2}\b', calendar_date, text)
        text = re.sub(
            r'\b([01]?\d|2[0-3])(?::([0-5]\d)(?:\s*([ap]\.m\.|[ap]m\b))?|\s*([ap]\.m\.|[ap]m\b))',
            clock_time, text, flags=re.I,
        )
        text = re.sub(r'\b(room\s+)([0-9]+)\b', lambda match: match[1] + digit_words(match[2], 'oh'),
                      text, flags=re.I)
        text = re.sub(r'(?<!\w)([0-9]{3})[- ]([0-9]{3})-([0-9]{4})(?!\w)',
                      lambda match: ', '.join(map(digit_words, match.groups())), text)
        return re.sub(rf'(?<!\w)(-?)({NUMBER_PATTERN})(?!\w)',
                      lambda match: ('minus ' if match[1] else '') + number_words(match[2], british), text)

    def phonemes(self, text, locale, context, phonemize):
        overrides = dict(self.proper_names)
        if context in self.contexts:
            entry = self.contexts[context]
            overrides[entry['text']] = entry
        alternatives = '|'.join(re.escape(word) for word in sorted(overrides, key=len, reverse=True))
        parts = re.split(rf'\b({alternatives})\b', text, flags=re.I)
        phonemes = []
        for part in parts:
            entry = overrides.get(part.casefold())
            if entry:
                phonemes.append(entry.get(locale, entry['phonemes']))
            elif part.strip():
                phonemes.append(phonemize(part, locale.lower()))
        return re.sub(r'\s+([,;.!?])', r'\1', ' '.join(phonemes)).strip()

    def for_piper(self, text, context):
        entry = self.contexts.get(context)
        if entry:
            return re.sub(rf"\b{entry['text']}\b", entry['spoken'], text, flags=re.I)
        return text
