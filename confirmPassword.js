const confirmPasswordInputs = {
    1: document.getElementById('confirmPassword1'),
    2: document.getElementById('confirmPassword2'),
    3: document.getElementById('confirmPassword3'),
    4: document.getElementById('confirmPassword4'),
    5: document.getElementById('confirmPassword5'),
    6: document.getElementById('confirmPassword6'),
    7: document.getElementById('confirmPassword7'),
    8: document.getElementById('confirmPassword8'),
    9: document.getElementById('confirmPassword9')
};

// Wait for DOM to be fully ready
document.addEventListener('DOMContentLoaded', function () {
    setTimeout(function() {
    console.log('confirmPassword.js loaded');

    // Run assignment before applying types
    assignConfirmPasswordTypes();
    console.log('Types assigned:', confirmPasswordSegments);

    // Apply types to confirm password inputs
    confirmPasswordSegments.forEach(segment => {
        segment.fields.forEach(fieldNum => {
            const input = confirmPasswordInputs[fieldNum];
            const typeKey = segment.typeKey;

            console.log(`Applying ${typeKey} to field ${fieldNum}`);

            if (typeKey === 'scrambledKeyboard') {
                input.placeholder = 'Type using the on-screen scrambled keyboard';
                input.classList.add('type-scrambled-keyboard');
                if (window.scrambledKeyboardAttach) {
                    window.scrambledKeyboardAttach(input);
                }
            } else if (typeKey === 'binaryCode') {
                input.placeholder = 'Use only 0 and 1';
                input.classList.add('type-binary-code');
                input.addEventListener('keydown', function (e) {
                    if (['Backspace', 'Tab', 'Enter', 'ArrowLeft', 'ArrowRight', 'Delete'].includes(e.key)) {
                        return;
                    }
                    if (e.key !== '0' && e.key !== '1') {
                        e.preventDefault();
                    }
                });
            } else if (typeKey === 'oldPhoneKeypad') {
                input.placeholder = 'Use the old phone keypad to type';
                input.classList.add('type-old-phone-keypad');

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
                const timeout = 800;

                input.addEventListener('keydown', function (e) {
                    if (['Backspace', 'Tab', 'Enter', 'ArrowLeft', 'ArrowRight', 'Delete'].includes(e.key)) {
                        return;
                    }
                    if (!map[e.key]) {
                        e.preventDefault();
                        return;
                    }
                    e.preventDefault();
                    const now = Date.now();

                    if (e.key !== lastKey || now - lastTime > timeout) {
                        input.value = input.value + map[e.key][0];
                        pressIndex = 0;
                    } else {
                        pressIndex = (pressIndex + 1) % map[e.key].length;
                        input.value = input.value.slice(0, -1) + map[e.key][pressIndex];
                    }

                    lastKey = e.key;
                    lastTime = now;
                });

                input.addEventListener('blur', function () {
                    lastKey = null;
                    pressIndex = 0;
                });
            } else if (typeKey === 'morseCode') {
                input.placeholder = 'Enter text using Morse code (. and -)';
                input.classList.add('type-morse-code');
                input.addEventListener('keydown', function (e) {
                    const allowedCtrl = ['Backspace', 'Tab', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Delete', 'Home', 'End'];
                    if (allowedCtrl.includes(e.key)) return;
                    if (e.ctrlKey || e.metaKey || e.altKey) return;

                    if (e.key === '.' || e.key === '-' || e.key === ' ') {
                        return;
                    }

                    e.preventDefault();
                });

                input.addEventListener('paste', function (e) {
                    e.preventDefault();
                });
            }
        });
    });

    // Validation logic
    function getDecryptedValue(value, typeKey) {
        console.log(`Decrypting value "${value}" with type ${typeKey}`);
        if (typeKey === 'binaryCode') {
            const result = binaryToText(value);
            console.log(`Binary decoded to: "${result}"`);
            return result;
        }
        if (typeKey === 'morseCode') {
            const result = morseToText(value);
            console.log(`Morse decoded to: "${result}"`);
            return result;
        }
        return value;
    }

    function validateConfirmPassword(fieldNum) {
        const input = confirmPasswordInputs[fieldNum];
        const errorDiv = document.getElementById(`confirmPassword${fieldNum}-error`);
        const typeKey = getConfirmPasswordTypeKey(fieldNum);

        console.log(`Validating field ${fieldNum}, type: ${typeKey}`);

        if (!input) {
            console.error(`Input not found for field ${fieldNum}`);
            return false;
        }

        if (!gameFields.password.value) {
            console.log(`Password field is empty`);
            errorDiv.textContent = 'Enter a password first';
            errorDiv.style.display = 'block';
            return false;
        }

        // Get the password type and decrypt it too
        const passwordType = assignedTypes['password'];
        const mainPasswordRaw = gameFields.password.value;
        const mainPassword = getDecryptedValue(mainPasswordRaw, passwordType?.key);

        const rawConfirmValue = input.value;
        const confirmValue = getDecryptedValue(rawConfirmValue, typeKey);

        console.log(`Field ${fieldNum}:`);
        console.log(`  Main password raw: "${mainPasswordRaw}" (type: ${passwordType?.key})`);
        console.log(`  Main password decrypted: "${mainPassword}"`);
        console.log(`  Confirm raw: "${rawConfirmValue}" (type: ${typeKey})`);
        console.log(`  Confirm decrypted: "${confirmValue}"`);
        console.log(`  Match: ${confirmValue === mainPassword}`);

        if (confirmValue !== mainPassword) {
            console.log(`MISMATCH on field ${fieldNum}`);
            errorDiv.textContent = 'Passwords do not match';
            errorDiv.style.display = 'block';
            input.classList.add('error');
            return false;
        }

        console.log(`MATCH on field ${fieldNum}`);
        errorDiv.style.display = 'none';
        input.classList.remove('error');
        return true;
    }

    // Add input listeners to each confirm password field
    Object.keys(confirmPasswordInputs).forEach(num => {
        const input = confirmPasswordInputs[num];

        input.addEventListener('input', () => {
            console.log(`\n=== Input event on field ${num} ===`);
            console.log(`Current value: "${input.value}"`);

            if (input.value.length > 0) {
                const isValid = validateConfirmPassword(num);
                console.log(`Validation result: ${isValid}`);

                // Show next field ONLY if this field validates and password exists
                if (isValid && gameFields.password.value) {
                    if (num < 9) {
                        const nextNum = parseInt(num) + 1;
                        const nextGroup = document.getElementById(`confirmPassword${nextNum}-group`);
                        if (nextGroup) {
                            console.log(`Showing field ${nextNum}`);
                            nextGroup.style.display = 'block';
                            confirmPasswordInputs[nextNum].focus();
                        }
                    }
                }
            }
            updateSubmitButtonState();
        });
    });

    // Update submit button state
    function updateSubmitButtonState() {
        const submitBtn = document.querySelector('button[type="submit"]');
        let allValid = true;

        for (let i = 1; i <= 9; i++) {
            const input = confirmPasswordInputs[i];
            if (!input.value || !validateConfirmPassword(i)) {
                allValid = false;
                break;
            }
        }

        submitBtn.disabled = !allValid;
        console.log(`Submit button disabled: ${submitBtn.disabled}`);
    }

    // Monitor main password and all confirm fields
    gameFields.password.addEventListener('input', () => {
        console.log('Password field changed');
        for (let i = 1; i <= 9; i++) {
            const input = confirmPasswordInputs[i];
            if (input.value) {
                validateConfirmPassword(i);
            }
        }
        updateSubmitButtonState();
    });

    // Initialize button state
    updateSubmitButtonState();
}, 100);});