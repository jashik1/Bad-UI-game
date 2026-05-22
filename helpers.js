
      const morse_map = {
            'a': '.-',   'b': '-...', 'c': '-.-.', 'd': '-..',
            'e': '.',    'f': '..-.', 'g': '--.',  'h': '....',
            'i': '..',   'j': '.---', 'k': '-.-',  'l': '.-..',
            'm': '--',   'n': '-.',   'o': '---',  'p': '.--.',
            'q': '--.-', 'r': '.-.',  's': '...',  't': '-',
            'u': '..-',  'v': '...-', 'w': '.--',  'x': '-..-',
            'y': '-.--', 'z': '--..',
            '0': '-----', '1': '.----', '2': '..---', '3': '...--',
            '4': '....-', '5': '.....', '6': '-....', '7': '--...',
            '8': '---..', '9': '----.', '@': '.--.-.', '.': '.-.-.-'
        };

        // Inverse map: morse → letter
        const morse_reverse = {};
        Object.keys(morse_map).forEach(ch => {
            morse_reverse[morse_map[ch]] = ch;
        });

        // Decode Morse where letters are separated by spaces, words by " / " or "   "
        function morseToText(morseStr) {
            morseStr = morseStr.trim();
            if (!morseStr) return '';

            // Support:
            // - ".... . .-.. .-.. ---"           (letters separated by space)
            // - ".... . .-.. .-.. --- / .--"     (words separated by /)
            // - "....   .-.-   ..."             (words by 3+ spaces)
            const words = morseStr.split(/\s{2,}|\s*\/\s*/); // split on 2+ spaces or "/"
            const decodedWords = [];

            for (const word of words) {
                const letters = word.split(/\s+/);
                let decodedWord = '';

                for (const letterCode of letters) {
                    const ch = morse_reverse[letterCode];
                    if (!ch) {
                        // unknown morse sequence, keep a question mark
                        decodedWord += '?';
                    } else {
                        decodedWord += ch;
                    }
                }

                decodedWords.push(decodedWord);
            }

            return decodedWords.join(' ');
        }

        //Binary to text converter

        function binaryToText(binaryStr) {
            binaryStr = binaryStr.trim();
            if (!binaryStr) return '';
            let chunks = [];
            if (binaryStr.includes(' ')) {
                chunks = binaryStr.split(/\s+/);
            } else {
                for (let i = 0; i < binaryStr.length; i += 8) {
                    chunks.push(binaryStr.slice(i, i + 8));
                }
            }
            let result = '';
            for (const chunk of chunks) {
                if (chunk.length !== 8 || /[^01]/.test(chunk)) continue;
                const code = parseInt(chunk, 2);
                result += String.fromCharCode(code);
            }
            return result;
        }
        //Words to digits converter
        function wordsToDigits(value) {
            const map = {
                zero: '0',
                one: '1',
                two: '2',
                three: '3',
                four: '4',
                five: '5',
                six: '6',
                seven: '7',
                eight: '8',
                nine: '9'
            };

            const trimmed = value.trim();
            if (!trimmed) return '';

            const parts = trimmed.split(/\s+/);
            let out = '';

            for (const word of parts) {
                const d = map[word];
                if (d === undefined) {
                    return value; // fallback: if something is wrong, keep original
                }
                out += d;
            }

            return out;
        }

        // Numbers by words validation
        function isNumbersByWordsValid(value) {
            const allowed = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];

            const trimmed = value.trim();
            if (!trimmed) return false; // must not be empty

            const parts = trimmed.split(/\s+/); // split by spaces
            return parts.every(word => allowed.includes(word));
        }
        // Email validation
        function isValidEmail(value) {
            value = value.trim();
            if (!value) return false;

            // No spaces allowed
            if (/\s/.test(value)) return false;

            const atIndex = value.indexOf('@');
            if (atIndex <= 0) return false; // no @, or nothing before it

            const local = value.slice(0, atIndex);
            const domain = value.slice(atIndex + 1);

            if (!local || !domain) return false;

            // Local part: allow letters, digits, dot, underscore, plus, hyphen
            // (you can tighten this if you want)
            if (!/^[A-Za-z0-9._+-]+$/.test(local)) return false;

            // Domain must contain at least one dot
            const lastDot = domain.lastIndexOf('.');
            if (lastDot <= 0 || lastDot === domain.length - 1) {
                // no dot, or dot at start, or dot at end
                return false;
            }

            const domainName = domain.slice(0, lastDot); // e.g. "example.co"
            const tld = domain.slice(lastDot + 1);       // e.g. "uk", "com"

            if (!domainName || !tld) return false;

            // Domain name part: letters, digits, hyphen, but not starting/ending with hyphen
            // and no consecutive dots/hyphens
            if (!/^[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*$/.test(domainName)) return false;
            if (domainName.startsWith('-') || domainName.endsWith('-')) return false;

            // TLD: letters only, 2+ chars (e.g. "com", "net", "cz")
            if (!/^[A-Za-z]{2,}$/.test(tld)) return false;

            return true;
            }