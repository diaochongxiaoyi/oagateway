const loadScript = async id => {
  return new Promise((resolve, reject) => {
    try {
      const script = document.createElement('script')
      script.setAttribute('type', 'text/javascript')
      script.setAttribute('id', id)
      script.onload = resolve
      script.onerror = reject
      script.src = '/open-jssdk-v0.1.0.umd.js'
      script.async = true

      document.body.appendChild(script)
    } catch (e) {
      console.error(e)
    }
  })
}

export default loadScript
