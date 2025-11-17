/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-12-11 15:31:47
 */
import * as core from './core'
import NumberFormat from './number-format'
import defaultOptions from './options'
export default {
  bind: (el, binding, vnode) => {
    const { value, modifiers } = binding
    const options = Object.assign(core.cloneDeep(defaultOptions), value, modifiers)

    const { reverseFill, precision, decimal } = options
    el.options = options

    el.setAttribute('inputmode', 'numeric')

    if (reverseFill && el.value) {
      el.value = parseFloat(new NumberFormat({ ...options, reverseFill: false }).unformat(el.value)).toFixed(precision)
      if (vnode?.props?.value) {
        vnode.props.value = el.value
      }
    } else if (el.value && !isNaN(Number(el.value))) {
      el.value = el.value.replace('.', decimal)
    }
    // 设置初始值
    core.updateValue(el, vnode, { force: options.prefill, clean: true, emit: false })
  },
  inserted: el => {
    el = core.getInputElement(el)
    // prefer adding event listener to parent element to avoid Firefox bug which does not
    // execute `useCapture: true` event handlers before non-capturing event handlers
    const handlerOwner = el.parentElement || el

    // use anonymous event handler to avoid inadvertently removing masking for all inputs within a container
    const oninput = e => {
      if (e.target !== el) {
        return
      }
      core.inputHandler(e)
    }

    const onblur = e => {
      if (e.target !== el) {
        return
      }
      core.blurHandler(e)
    }

    // check decimal key and insert to current element
    // updated cursor position after format the value
    const onkeydown = e => {
      if (e.target !== el) {
        return
      }
      core.keydownHandler(e, el)
    }

    handlerOwner.addEventListener('input', oninput, true)
    handlerOwner.addEventListener('blur', onblur, true)
    handlerOwner.addEventListener('keydown', onkeydown, true)

    el.cleanup = () => {
      handlerOwner.removeEventListener('input', oninput, true)
      handlerOwner.removeEventListener('blur', onblur, true)
      handlerOwner.removeEventListener('keydown', onkeydown, true)
    }
  },
  update: (el, binding, vnode) => {
    const { value, oldValue, modifiers } = binding
    el = core.getInputElement(el)
    if (value !== oldValue) {
      const options = el.options
      el.options = Object.assign(options, value, modifiers)
      core.updateValue(el, vnode, { force: true, clean: false, emit: false })
    } else {
      core.updateValue(el, vnode, { emit: false })
    }
  },
  unbind: el => {
    //清除事件
    core.getInputElement(el).cleanup()
  }
}
