/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-12-11 14:57:14
 */
import NumberFormat from './number-format'

export const MINUS = '-'

export function cloneDeep(data) {
  return JSON.parse(JSON.stringify(data))
}

export function InputEvent(event) {
  return new CustomEvent(event, {
    bubbles: true,
    cancelable: true,
    detail: { facade: true }
  })
}

export function getInputElement(el) {
  const inputElement = el instanceof HTMLInputElement ? el : el.querySelector('input')
  /* istanbul ignore next */
  if (!inputElement) {
    throw new Error('number directive requires an input element')
  }
  return inputElement
}

export function updateValue(el, vnode, { emit = true, force = false, clean = false } = {}) {
  const { options, oldValue } = el
  const { reverseFill, max, min } = options
  const currentValue = vnode?.props?.value || el.value

  if (force || oldValue !== currentValue) {
    const number = new NumberFormat(options).clean(clean && !reverseFill)
    let masked = number.format(currentValue)
    let unmasked = number.clean(!reverseFill).unformat(currentValue)

    // check value with in range max and min value
    if (clean) {
      if (Number(max) === max && Number(unmasked) > max) {
        masked = number.format(max)
        unmasked = max.toString()
      } else if (Number(min) === min && Number(unmasked) < min) {
        masked = number.format(min)
        unmasked = min.toString()
      }
    }

    el.oldValue = masked
    el.unmasked = unmasked

    // safari makes the cursor jump to the end if el.value gets assign even if to the same value
    if (el.value !== masked) {
      el.value = masked
    }

    // this part needs to be outside the above IF statement for vuetify in firefox
    // drawback is that we endup with two's input events in firefox
    return emit && el.dispatchEvent(InputEvent('input'))
  }
}

export function inputHandler(event) {
  const { target, detail } = event

  // We dont need to run this method on the event we emit (prevent event loop)
  if (detail?.facade) {
    return false
  }

  // since we will be emitting our own custom input event
  // we can stop propagation of this native event
  event.stopPropagation()

  let positionFromEnd = target.value.length
  const { oldValue, options } = target
  if (target.selectionEnd) {
    positionFromEnd = target.value.length - target.selectionEnd
  }

  updateValue(target, null, { clean: !options.precision, emit: false })

  // updated cursor position
  if (options.suffix) {
    positionFromEnd = Math.max(positionFromEnd, options.suffix.length)
  }
  positionFromEnd = target.value.length - positionFromEnd
  if (options.prefix) {
    positionFromEnd = Math.max(positionFromEnd, options.prefix.length)
  }
  updateCursor(target, positionFromEnd)

  if (oldValue !== target.value) {
    target.dispatchEvent(InputEvent('input'))
  }
}

/**
 * Blur event handler
 *
 * @param {CustomInputEvent} event The event object
 */
export function blurHandler(event) {
  const { target } = event

  const { oldValue } = target

  updateValue(target, null, { force: true, clean: true, emit: false })

  if (oldValue !== target.value) {
    target.dispatchEvent(InputEvent('input'))
  }
}

/**
 * Keydown event handler
 *
 * @param {KeyboardEvent} event The event object
 */
export function keydownHandler(event, el) {
  const { options } = el
  const { prefix, suffix, decimal, min, separator } = options
  const { key } = event
  const regExp = new RegExp(`${prefix}|${suffix}`, 'g')
  const newValue = el.value.replace(regExp, '')
  const canBeNegative = min === undefined || Number(min) < 0 || Number(min) !== min
  if (key === decimal) {
    if (newValue.includes(decimal)) {
      event.preventDefault()
    } else if (!newValue) {
      el.value = '0' + decimal
      // trigger input event
      el.dispatchEvent(new Event('input'))
    }
  } else if (key === MINUS && !canBeNegative) {
    event.preventDefault()
  } else if (key === 'Backspace') {
    // check current cursor position is after separator when backspace key down
    const selectionEnd = el.selectionEnd || 0
    const character = el.value.slice(selectionEnd - 1, selectionEnd)
    const replace = el.value.slice(selectionEnd - 2, selectionEnd)
    let positionFromEnd = el.value.length - selectionEnd
    if ([prefix, MINUS, separator].includes(character)) {
      event.preventDefault()
      if (character === separator) {
        el.value = el.value.replace(replace, '')
      } else {
        el.value = el.value.replace(new RegExp(`[${prefix}${MINUS}]`, 'g'), '')
      }
      positionFromEnd = Math.max(positionFromEnd, suffix.length)
      positionFromEnd = el.value.length - positionFromEnd
      positionFromEnd = Math.max(positionFromEnd, prefix.length)
      updateCursor(el, positionFromEnd)
      // trigger input event
      el.dispatchEvent(new Event('input'))
    }
  }
}

// 更新游标
export function updateCursor(el, position) {
  const setSelectionRange = () => {
    el.setSelectionRange(position, position)
  }
  setSelectionRange()
  // Android Fix
  setTimeout(setSelectionRange, 1)
}
