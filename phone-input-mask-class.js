class PhoneInputMask {
	spaces_after = [3, 6];
	regex = /^\+38 \d{3} \d{3} \d{4}$/;
	constructor(input) {
		this.input = input;
	}
	applyMask() {
		this.input.addEventListener('beforeinput', this.handleBeforeInput.bind(this));
		this.input.addEventListener('input', this.mask.bind(this));
		this.input.addEventListener('blur', this.mask.bind(this));
		this.input.addEventListener('focus', this.mask.bind(this));
	}
	mask(event) {
		let cursorPosition = this.input.selectionStart;
		let raw_val = this.input.value;
		const keepCursor = (event && typeof event.keepCursor === 'number') ? event.keepCursor : undefined;

		let digitsBeforeCaret = raw_val.slice(0, cursorPosition ?? 0).replace(/\D/g, '');

		if (raw_val === '+38' || raw_val === '+38 ') {
			this.input.value = '+38 ';
			return;
		}
		if (raw_val.endsWith(' ')) {
			this.input.value = raw_val.substring(0, raw_val.length - 1);
		}

		let value = raw_val.replace(/\D/g, '');
		if (!value.length) {
			this.input.value = '';
			return;
		}

		if (value.startsWith('38')) {
			value = value.slice(2);
			digitsBeforeCaret = digitsBeforeCaret.slice(0, 2) === '38'
				? digitsBeforeCaret.slice(2)
				: digitsBeforeCaret;
		}

		value = value.slice(0, 10);
		digitsBeforeCaret = Math.max(0, Math.min(10, digitsBeforeCaret.length));

		let maskedValue = '';
		for (let i = 0; i < value.length; i++) {
			maskedValue += value[i];
			if (this.spaces_after.includes(i + 1)) {
				maskedValue += ' ';
			}
		}

		this.input.value = '+38 ' + maskedValue;

		const caretFromDigits = (digitCount) => {
			let pos = 4;
			for (let i = 0; i < Math.min(digitCount, value.length); i++) {
				pos += 1;
				if (this.spaces_after.includes(i + 1)) pos += 1;
			}
			return Math.max(4, Math.min(this.input.value.length, pos));
		};
		if (keepCursor !== undefined) {
			const pos = Math.max(4, Math.min(this.input.value.length, keepCursor));
			this.input.setSelectionRange(pos, pos);
		} else if (cursorPosition !== raw_val.length && event?.type !== 'blur') {
			const pos = caretFromDigits(digitsBeforeCaret);
			this.input.setSelectionRange(pos, pos);
		}

		this.validate();
	}
	handleBeforeInput(event) {
		const cursorPosition = this.input.selectionStart;
		const raw_val = this.input.value;
		const inputType = event.inputType;
		const spaces_positions = raw_val.split("").map(function (c, i) { if (c == ' ') return i; }).filter(function (v) { return v >= 0; });

		if ((raw_val === '+38' || raw_val === '+38 ') && event.inputType === 'deleteContentBackward') {
			event.preventDefault();
			this.input.value = '+38 ';
			this.input.setSelectionRange(4, 4);
			return;
		}
		if (inputType === 'deleteContentForward') {
			event.preventDefault();

			let delPos = cursorPosition;
			if (delPos < raw_val.length) {
				const slice_pos = spaces_positions.includes(cursorPosition) ? delPos + 1 : delPos;
				this.input.value = raw_val.slice(0, slice_pos) + raw_val.slice(slice_pos + 1);
			}

			this.mask({ keepCursor: cursorPosition });
		}
		if (inputType === 'deleteContentBackward') {
			event.preventDefault();
			spaces_positions.shift();
			let delPos = spaces_positions.includes(cursorPosition - 1) ? cursorPosition - 2 : cursorPosition - 1;
			if (delPos >= 4) {
				this.input.value = raw_val.slice(0, delPos) + raw_val.slice(delPos + 1);
			}

			this.mask({ keepCursor: Math.max(4, delPos) });
		}

	}
	validate() {
		const valid = this.regex.test(this.input.value);
		if (!valid) {
			this.input.classList.add('has-error');
		} else {
			this.input.classList.remove('has-error');
		}
	}
}
