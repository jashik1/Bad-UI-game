        const form = document.getElementById("registerForm");
        const modal = document.getElementById("confirmModal");
        const summaryDiv = document.getElementById("confirmSummary");
        const confirmBackBtn = document.getElementById("confirmBack");
        const confirmSubmitBtn = document.getElementById("confirmSubmit");

        form.addEventListener("submit", function (e) {
            e.preventDefault();

            //    Build a "decoded" view of the form without changing the inputs
            //    - For binaryCode fields: decode 0/1 to text
            //    - For others: use input.value as-is
            const decodedValues = {};
            Object.keys(gameFields).forEach(fieldId => {
                const input = gameFields[fieldId];
                const type = assignedTypes[fieldId];
                if (!input) return;

                const raw = input.value; // what the user actually sees

                if (type && type.key === 'binaryCode') {
                    decodedValues[fieldId] = binaryToText(raw);
                } else if (type && type.key === 'morseCode') {
                    decodedValues[fieldId] = morseToText(raw);
                } else {
                    decodedValues[fieldId] = raw;
                }
            });

            //  Validate numbersByWords fields on the RAW text (what the user typed)
            let numbersByWordsError = null;
            Object.keys(gameFields).forEach(fieldId => {
                const input = gameFields[fieldId];
                const type = assignedTypes[fieldId];
                if (!input || !type) return;

                if (type.key === 'numbersByWords') {
                    if (!isNumbersByWordsValid(input.value)) {
                        const label = document.querySelector(`label[for="${input.id}"]`);
                        const labelText = label ? label.textContent : fieldId;
                        numbersByWordsError = `Field "${labelText}" must contain only lowercase number words (zero–nine).`;
                    }
                }
            });

            if (numbersByWordsError) {
                alert(numbersByWordsError);
                return; // leave everything as typed
            }

            //    Build another view with "converted" values for nice display:
            //    - numbersByWords: convert "one two" -> "12"
            //    - others: use decodedValues
            const finalDisplayValues = {};
            Object.keys(gameFields).forEach(fieldId => {
                const input = gameFields[fieldId];
                const type = assignedTypes[fieldId];
                if (!input) return;

                const decoded = decodedValues[fieldId];

                if (type && type.key === 'numbersByWords') {
                    finalDisplayValues[fieldId] = wordsToDigits(input.value);
                } else {
                    finalDisplayValues[fieldId] = decoded;
                }
            });

            //  Validate name fields, allow only letters and spaces
            const nameFields = ['firstName', 'lastName'];
            for (const fieldId of nameFields) {
                const input = gameFields[fieldId];
                if (!input) continue;

                const value = (finalDisplayValues[fieldId] || '').trim();
                const label = document.querySelector(`label[for="${input.id}"]`);
                const labelText = label ? label.textContent : fieldId;

                if (!value) {
                    alert(`Your ${labelText} cannot be empty.`);
                    return;
                }

                // Allow letters and spaces only
                if (!/^[A-Za-z ]+$/.test(value)) {
                    alert(`Your ${labelText} contains invalid characters.`);
                    return;
                }
            }

             // Validate gender: only letters (and spaces), no digits or special characters
            (function() {
                const fieldId = 'gender';
                const input = gameFields[fieldId];
                if (!input) return;

                const value = (finalDisplayValues[fieldId] || '').trim();
                const label = document.querySelector(`label[for="${input.id}"]`);
                const labelText = label ? label.textContent : fieldId;

                if (!value) {
                    alert(`Your ${labelText} cannot be empty.`);
                    return;
                }

                // Allow letters and spaces only
                if (!/^[A-Za-z ]+$/.test(value)) {
                    alert(`Your ${labelText} contains invalid characters.`);
                    return;
                }
            })();

                //  Validate age and phoneNumber: after decoding/conversion they must be digits only
                const numericFields = ['age', 'phoneNumber'];

                for (const fieldId of numericFields) {
                    const input = gameFields[fieldId];
                    if (!input) continue;

                    // Use the final display value for validation
                    const value = (finalDisplayValues[fieldId] || '').trim();
                    const label = document.querySelector(`label[for="${input.id}"]`);
                    const labelText = label ? label.textContent : fieldId;

                    if (!value) {
                        alert(`Your ${labelText} cannot be empty.`);
                        return;
                    }

                    if (!/^\d+$/.test(value)) {
                        alert(`Your ${labelText} must be a number.`);
                        return;
                    }

                    if (fieldId === 'phoneNumber' && value.length !== 9) {
                    alert(`Your Phone Number isn't valid.`);
                    return;
                    }
                }

            //  Validate emails using decoded values (binary emails become text here)
            const emailFields = ['email', 'recoveryEmail'];
            for (const fieldId of emailFields) {
                const input = gameFields[fieldId];
                if (!input) continue;

                const value = (decodedValues[fieldId] || '').trim();
                const label = document.querySelector(`label[for="${input.id}"]`);
                const labelText = label ? label.textContent : 'email';

                if (!value) {
                    alert(`Your ${labelText} cannot be empty.`);
                    return;
                }

                if (!isValidEmail(value)) {
                    alert(`Your ${labelText} isn't valid.`);
                    return;
                }
            }

            //  All validation passed; build summary using finalDisplayValues
            let html = '';
            Object.keys(gameFields).forEach(fieldId => {
                const input = gameFields[fieldId];
                if (!input) return;
                const label = document.querySelector(`label[for="${input.id}"]`);
                const labelText = label ? label.textContent : fieldId;
                const displayValue = finalDisplayValues[fieldId] ?? input.value;
                html += `<p><strong>${labelText}:</strong> ${displayValue}</p>`;
            });

            summaryDiv.innerHTML = html;
            modal.style.display = 'flex';
        });

        // Back button: close popup and allow editing
        confirmBackBtn.addEventListener('click', () => {
            modal.style.display = 'none';
        });

        // Confirm button: final submit (you can replace alert with real submit logic)
        confirmSubmitBtn.addEventListener('click', () => {
            modal.style.display = 'none';
            // Here you could send data to a server. For now:
            alert('Form finally submitted!');
            // You could also reset:
            // form.reset();
        });