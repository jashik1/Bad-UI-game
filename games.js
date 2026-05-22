const gameFields = {
            firstName: document.getElementById('firstName'),
            lastName: document.getElementById('lastName'),
            username: document.getElementById('username'),
            gender: document.getElementById('gender'),
            age: document.getElementById('age'),
            email: document.getElementById('email'),
            address: document.getElementById('address'),
            recoveryEmail: document.getElementById('recoveryEmail'),
            phoneNumber: document.getElementById('phoneNumber'),
            password: document.getElementById('password'),
            // ^^ deprecated, we have confirmPassword1–9 now
        };
// Define confirm password segments and their available types
const confirmPasswordSegments = [
    { fields: [1, 2, 3], typeKey: null },      // Segment 1: fields 1-3
    { fields: [4, 5, 6], typeKey: null },      // Segment 2: fields 4-6
    { fields: [7, 8, 9], typeKey: null }       // Segment 3: fields 7-9
];

// Available types for confirm passwords with allowed segments
const confirmPasswordAvailableTypes = [
    {
        key: 'scrambledKeyboard',
        allowedOn: ['confirmPassword:1-3', 'confirmPassword:4-6', 'confirmPassword:7-9']
    },
    {
        key: 'binaryCode',
        allowedOn: ['confirmPassword:1-3', 'confirmPassword:4-6', 'confirmPassword:7-9']
    },
    {
        key: 'oldPhoneKeypad',
        allowedOn: ['confirmPassword:1-3', 'confirmPassword:4-6', 'confirmPassword:7-9']
    },
    {
        key: 'morseCode',
        allowedOn: ['confirmPassword:1-3', 'confirmPassword:4-6', 'confirmPassword:7-9']
    }
];

// Assign random types to segments (no duplicates between segments)
function assignConfirmPasswordTypes() {
    const usedTypes = [];

    confirmPasswordSegments.forEach((segment, segmentIndex) => {
        const segmentLabel = `confirmPassword:${segment.fields[0]}-${segment.fields[2]}`;

        // Find types allowed on this segment and not yet used
        const availableForThisSegment = confirmPasswordAvailableTypes.filter(t => 
            t.allowedOn.includes(segmentLabel) && !usedTypes.includes(t.key)
        );

        if (availableForThisSegment.length === 0) {
            // If we've run out of allowed types, reset and use any allowed type
            availableForThisSegment.push(
                ...confirmPasswordAvailableTypes.filter(t => t.allowedOn.includes(segmentLabel))
            );
        }

        if (availableForThisSegment.length === 0) {
            console.error(`No types available for segment ${segmentLabel}`);
            return;
        }

        // Pick a random type from available options
        const randomIndex = Math.floor(Math.random() * availableForThisSegment.length);
        segment.typeKey = availableForThisSegment[randomIndex].key;
        usedTypes.push(segment.typeKey);
    });
}

// Helper function to get segment type key for a field number
function getConfirmPasswordTypeKey(fieldNum) {
    for (const segment of confirmPasswordSegments) {
        if (segment.fields.includes(fieldNum)) {
            return segment.typeKey;
        }
    }
    return null;
}

        const fieldTypes = [
            // 1. Throwing ball
            {
                key: 'throwingBall',
                allowedOn: ['age', 'phone'],
                placeholder: 'Hold and release to land the ball on the correct value',
                cssClass: 'type-throwing-ball'
            },

            // 2. Gambling (roulette/slots) — only for age
            {
                key: 'gambling',
                allowedOn: ['age'],
                placeholder: 'Spin to get your age',
                cssClass: 'type-gambling'
            },

            // 3. Address via Google Maps zoom
            {
                key: 'mapZoom',
                allowedOn: ['address'],
                placeholder: 'Zoom the map all the way to your house',
                cssClass: 'type-map-zoom'
            },

            // 4. Display keyboard (on-screen, scrambled alphabet)
            {
                key: 'scrambledKeyboard',
                allowedOn: ['username', 'firstName', 'lastName', 'gender', 'password', 'email', 'recoveryEmail', 'age', 'phoneNumber'],
                placeholder: 'Type using the on-screen scrambled keyboard',
                cssClass: 'type-scrambled-keyboard'
            },

            // 5. Morse code input
            {
                key: 'morseCode',
                allowedOn: ['username', 'firstName', 'lastName', 'gender', 'address', 'phoneNumber', 'email', 'recoveryEmail', 'age'],
                placeholder: 'Enter text using Morse code',
                cssClass: 'type-morse-code'
            },

            // 6. Binary code (only 0 and 1)
            {
                key: 'binaryCode',
                allowedOn: ['username', 'firstName', 'lastName', 'gender', 'password', 'phoneNumber', 'email', 'recoveryEmail', 'age'],
                placeholder: 'Use only 0 and 1',
                cssClass: 'type-binary-code'
            },

            // 7. Old phone keypad typing (multi-press)
            {
                key: 'oldPhoneKeypad',
                allowedOn: ['username', 'firstName', 'lastName', 'gender', 'address'],
                placeholder: 'Use the old phone keypad to type (1 = abc, 2 = def, ...)',
                cssClass: 'type-old-phone-keypad'
            },

            // 8. Numbers by words (zero–nine only)
            {
                key: 'numbersByWords',
                allowedOn: ['phoneNumber', 'age'],
                placeholder: 'Write numbers as words (zero to nine)',
                cssClass: 'type-numbers-by-words'
            }
        ];

        const assignedTypes = {};

        // Minimal random assignment (no validation logic yet)
        function assignRandomTypes() {
            Object.keys(gameFields).forEach(fieldId => {
                const input = gameFields[fieldId];
                if (!input) return;

                // Find all types allowed on this field
                const possibleTypes = fieldTypes.filter(t => t.allowedOn.includes(fieldId));
                if (possibleTypes.length === 0) {
                    return; // no mini-game for this field
                }

                // Pick one at random
                const randomIndex = Math.floor(Math.random() * possibleTypes.length);
                const chosenType = possibleTypes[randomIndex];

                // Save assignment
                assignedTypes[fieldId] = chosenType;

                // Apply placeholder and CSS class
                input.placeholder = chosenType.placeholder;
                input.classList.add(chosenType.cssClass);

                // Scrambled keyboard
                if (chosenType.key === 'scrambledKeyboard') {
                    if (window.scrambledKeyboardAttach) {
                        window.scrambledKeyboardAttach(input);
                    }
                }

                // Morse code
                if (chosenType.key === 'morseCode') {
                    input.addEventListener('keydown', function (e) {
                        // allow navigation and control keys
                        const allowedCtrl = ['Backspace', 'Tab', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Delete', 'Home', 'End'];
                        if (allowedCtrl.includes(e.key)) return;
                        if (e.ctrlKey || e.metaKey || e.altKey) return; // allow shortcuts

                        // allow dot, dash, space
                        if (e.key === '.' || e.key === '-' || e.key === ' ') {
                            return;
                        }

                        // block everything else
                        e.preventDefault();
                    });

                    // prevent paste of random text (optional evil)
                    input.addEventListener('paste', function (e) {
                        e.preventDefault();
                    });
                }

                // Gambling
                if (fieldId === 'age' && chosenType.key === 'gambling') {
                    const slotMachine = document.getElementById('age-slot-machine');
                    const d1 = document.getElementById('slot-d1');
                    const d2 = document.getElementById('slot-d2');
                    const spinBtn = document.getElementById('slot-spin');
                    const msg = document.getElementById('slot-message');

                    slotMachine.style.display = 'block';
                    input.readOnly = true;

                    spinBtn.addEventListener('click', () => {
                        const startTime = Date.now();
                        const duration = 1000;

                        const interval = setInterval(() => {
                            const elapsed = Date.now() - startTime;

                            d1.textContent = Math.floor(Math.random() * 10);
                            d2.textContent = Math.floor(Math.random() * 10);
                            if (elapsed >= duration) {
                                clearInterval(interval);


                                const finalAge = Math.floor((Math.random() * (99)) + 1);
                                const ageStr = String(finalAge).padStart(2, '0'); // e.g. 7 -> "07"

                                // Show final digits
                                d1.textContent = ageStr[0];
                                d2.textContent = ageStr[1];

                                // Put the value into the age input
                                input.value = finalAge;

                                msg.textContent = 'Your age is ' + finalAge + '. Click again to re-spin.';
                            }
                        }, 80);
                    });
                }

                if (fieldId === 'address' && chosenType.key === 'mapZoom') {
                    const mapWrapper = document.getElementById('address-map-wrapper');
                    mapWrapper.style.display = 'block';

                    // Optional: make typing impossible so they must use the map
                    // input.readOnly = true;

                    // Optional: when they change text, update map via geocode
                    input.addEventListener('change', () => {
                        if (input.value.trim()) {
                            geocodeAddress(input.value.trim());
                        }
                    });
                }

                // old phone keypad
                if (chosenType.key === 'oldPhoneKeypad') {
                    (function () {
                        const map = {
                            '2': ['a', 'b', 'c'],
                            '3': ['d', 'e', 'f'],
                            '4': ['g', 'h', 'i'],
                            '5': ['j', 'k', 'l'],
                            '6': ['m', 'n', 'o'],
                            '7': ['p', 'q', 'r', 's'],
                            '8': ['t', 'u', 'v'],
                            '9': ['w', 'x', 'y', 'z'],
                            '0': [' ']
                        };

                        let lastKey = null;
                        let lastTime = 0;
                        let pressIndex = 0;
                        const timeout = 800; // ms to wait before starting a new letter

                        input.addEventListener('keydown', function (e) {
                            // allow navigation and control keys
                            if (['Backspace', 'Tab', 'Enter', 'ArrowLeft', 'ArrowRight', 'Delete'].includes(e.key)) {
                                return;
                            }

                            // only handle numeric keys that are part of the old-phone mapping
                            if (!map[e.key]) {
                                // block other printable keys (letters, symbols)
                                e.preventDefault();
                                return;
                            }

                            e.preventDefault();
                            const now = Date.now();

                            if (e.key !== lastKey || now - lastTime > timeout) {
                                // start a new character: append first letter for this key
                                input.value = input.value + map[e.key][0];
                                pressIndex = 0;
                            } else {
                                // cycle to next letter for the same key: replace last character
                                pressIndex = (pressIndex + 1) % map[e.key].length;
                                input.value = input.value.slice(0, -1) + map[e.key][pressIndex];
                            }

                            lastKey = e.key;
                            lastTime = now;
                        });

                        // reset cycle when input loses focus
                        input.addEventListener('blur', function () {
                            lastKey = null;
                            pressIndex = 0;
                        });
                    })();
                }

                // numbers-by-words: block digit key presses and paste (prevent numbers being entered)
                if (chosenType.key === 'numbersByWords') {
                    (function () {
                        input.addEventListener('keydown', function (e) {
                            // allow navigation and control keys
                            if (['Backspace', 'Tab', 'Enter', 'ArrowLeft', 'ArrowRight', 'Delete', 'Home', 'End'].includes(e.key)) {
                                return;
                            }
                            if (e.ctrlKey || e.metaKey || e.altKey) return; // allow shortcuts

                            // block single-character digit keys
                            if (e.key && e.key.length === 1 && /[0-9]/.test(e.key)) {
                                e.preventDefault();
                                return;
                            }
                        });

                        // prevent paste of digits
                        input.addEventListener('paste', function (e) {
                            e.preventDefault();
                        });
                    })();
                }

                // Binary code
                if (chosenType.key === 'binaryCode') {
                    input.addEventListener('keydown', function (e) {
                        // allow control keys
                        if (['Backspace', 'Tab', 'Enter', 'ArrowLeft', 'ArrowRight', 'Delete'].includes(e.key)) {
                            return;
                        }

                        // only allow 0 and 1
                        if (e.key !== '0' && e.key !== '1') {
                            e.preventDefault();
                        }

                    });
                }


            }); // end forEach
        } // end assignRandomTypes

        // Run on page load
        assignRandomTypes();