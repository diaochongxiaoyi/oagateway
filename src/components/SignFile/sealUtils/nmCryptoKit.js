nmCryptokit.chromeExtension = 'cmamlpkmdkndadejjgakfjoiookoimml'
nmCryptokit.edgeExtension = 'undefined'
nmCryptokit.productID = 'com.cfca.cryptokit.jxcc'

nmCryptokit.extensionName = nmCryptokit.productID + '.extension'
nmCryptokit.reqEventName = nmCryptokit.productID + '.request'
nmCryptokit.respEventName = nmCryptokit.productID + '.response'

nmCryptokit.Browser = {
  IE: 'Internet Explorer',
  Edge: 'Edge',
  Edg: 'Edge(Chromium)',
  Chrome: 'Chrome',
  Safari: 'Safari',
  Firefox: 'Firefox'
}
// Encapsulate Chrome sendMessage callback to Promise
nmCryptokit.SendMessageforChrome = function (request) {
  return new Promise(function (resolve, reject) {
    chrome.runtime.sendMessage(nmCryptokit.chromeExtension, request, function (response) {
      if (response) {
        if (0 == response.errorcode) {
          resolve(response)
        } else {
          reject(response)
        }
      } else {
        const result = new Object()
        result.errorcode = 1
        result.result = chrome.runtime.lastError.message
        reject(result)
      }
    })
  })
}

// Encapsulate Chrome sendMessage callback to Promise
nmCryptokit.SendMessageforEdge = function (request) {
  return new Promise(function (resolve, reject) {
    chrome.runtime.sendMessage(nmCryptokit.edgeExtension, request, function (response) {
      if (response) {
        if (0 == response.errorcode) {
          resolve(response)
        } else {
          reject(response)
        }
      } else {
        const result = new Object()
        result.errorcode = 1
        result.result = chrome.runtime.lastError.message
        reject(result)
      }
    })
  })
}

// Encapsulate Edge&Firefox event to Promise
nmCryptokit.SendMessagebyEvent = function (request) {
  const event = new CustomEvent(nmCryptokit.reqEventName, { detail: request })
  document.dispatchEvent(event)

  return new Promise(function (resolve, reject) {
    let responseEventName = nmCryptokit.respEventName
    if (request.funcInfo != undefined && request.funcInfo.randomId != undefined) responseEventName += '.' + request.funcInfo.randomId

    document.addEventListener(
      responseEventName,
      function CallBack(e) {
        document.removeEventListener(e.type, CallBack)
        const eJson = JSON.parse(e.detail)
        if (null != eJson && 0 == eJson.errorcode) {
          resolve(eJson)
        } else {
          reject(eJson)
        }
      },
      false
    )
  })
}

nmCryptokit.SendMessage = function (browser, requestJSON) {
  if (nmCryptokit.Browser.Chrome == browser) {
    return nmCryptokit.SendMessageforChrome(requestJSON)
  } else if (nmCryptokit.Browser.Edg == browser) {
    return nmCryptokit.SendMessageforEdge(requestJSON)
  } else {
    return nmCryptokit.SendMessagebyEvent(requestJSON)
  }
}

nmCryptokit.checkExtension = function (browser) {
  return new Promise(function (resolve, reject) {
    const result = new Object()
    if (nmCryptokit.Browser.Chrome == browser || nmCryptokit.Browser.Edg == browser) {
      // chrome.runtime.sendMessage() could check extension  existence.
      if (chrome.runtime) {
        resolve(browser)
      } else {
        result.errorcode = 2
        result.result = 'Extension does not exist!'
        reject(result)
      }
    } else if (nmCryptokit.Browser.Firefox == browser) {
      if (document.getElementById(nmCryptokit.extensionName)) {
        resolve(browser)
      } else {
        result.errorcode = 2
        result.result = 'Extension does not exist!'
        reject(result)
      }
    } else {
      result.errorcode = 3
      result.result = 'Only support Chrome/Edge/Firefox'
      reject(result)
    }
  })
}

function nmCryptokit(browser) {
  this.browser = browser
}

function GenerateRandomId() {
  const charstring = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz1234567890'
  const maxPos = charstring.length
  let randomId = ''
  for (let i = 0; i < 10; i++) {
    randomId += charstring.charAt(Math.floor(Math.random() * maxPos))
  }
  return randomId
}

nmCryptokit.prototype.init = function () {
  const browser = this.browser

  return nmCryptokit
    .checkExtension(browser)
    .then(function (browser) {
      const request = new Object()
      request.action = 'connect'
      request.host = nmCryptokit.productID
      return nmCryptokit.SendMessage(browser, request)
    })
    .then(function () {
      const request = new Object()
      const funcInfo = new Object()
      const randomId = GenerateRandomId()
      funcInfo.function = 'checkHost'
      funcInfo.params = null
      funcInfo.randomId = randomId
      request.action = 'invoke'
      request.funcInfo = funcInfo
      return nmCryptokit.SendMessage(browser, request)
    })
}

nmCryptokit.prototype.uninit = function () {
  const request = new Object()
  request.action = 'disconnect'
  request.host = nmCryptokit.productID

  return nmCryptokit.SendMessage(this.browser, request)
}

nmCryptokit.prototype.getExtensionVersion = function () {
  const request = new Object()
  const funcInfo = new Object()
  const randomId = GenerateRandomId()

  funcInfo.function = 'getExtensionVersion'
  funcInfo.params = null
  funcInfo.randomId = randomId
  request.action = 'getExtensionVersion'
  request.funcInfo = funcInfo

  return nmCryptokit.SendMessage(this.browser, request)
}

nmCryptokit.prototype.getHostVersion = function () {
  const request = new Object()
  const funcInfo = new Object()
  const randomId = GenerateRandomId()

  funcInfo.function = 'GetVersion'
  funcInfo.params = null
  funcInfo.randomId = randomId

  request.action = 'invoke'
  request.funcInfo = funcInfo

  return nmCryptokit.SendMessage(this.browser, request)
}

nmCryptokit.prototype.selectCertificate = function (strSubjectDNFilter, strIssuerDNFilter, strSerialNo, strCSPFilter) {
  const request = new Object()
  const funcInfo = new Object()
  const paramArr = new Array()
  const randomId = GenerateRandomId()

  paramArr.push(strSubjectDNFilter)
  paramArr.push(strIssuerDNFilter)
  paramArr.push(strSerialNo)
  paramArr.push(strCSPFilter)

  funcInfo.function = 'SelectCertificate'
  funcInfo.params = paramArr
  funcInfo.randomId = randomId

  request.action = 'invoke'
  request.funcInfo = funcInfo

  return nmCryptokit.SendMessage(this.browser, request)
}

nmCryptokit.prototype.getSignCertInfo = function (strInfoType) {
  const request = new Object()
  const funcInfo = new Object()
  const paramArr = new Array()
  const randomId = GenerateRandomId()

  paramArr.push(strInfoType)

  funcInfo.function = 'getSignCertInfo'
  funcInfo.params = paramArr
  funcInfo.randomId = randomId

  request.action = 'invoke'
  request.funcInfo = funcInfo

  return nmCryptokit.SendMessage(this.browser, request)
}

nmCryptokit.prototype.signMsgPKCS7 = function (bstrSourceData, bstrHashAlg, bWithSourceData) {
  const request = new Object()
  const funcInfo = new Object()
  const paramArr = new Array()
  const randomId = GenerateRandomId()

  paramArr.push(bstrSourceData)
  paramArr.push(bstrHashAlg)
  paramArr.push(bWithSourceData)

  funcInfo.function = 'SignMsgPKCS7'
  funcInfo.params = paramArr
  funcInfo.randomId = randomId

  request.action = 'invoke'
  request.funcInfo = funcInfo

  return nmCryptokit.SendMessage(this.browser, request)
}

nmCryptokit.prototype.signHashPKCS7Detached = function (bstrSourceData, bstrHashAlg) {
  const request = new Object()
  const funcInfo = new Object()
  const paramArr = new Array()
  const randomId = GenerateRandomId()

  paramArr.push(bstrSourceData)
  paramArr.push(bstrHashAlg)

  funcInfo.function = 'SignHashPKCS7Detached'
  funcInfo.params = paramArr
  funcInfo.randomId = randomId

  request.action = 'invoke'
  request.funcInfo = funcInfo

  return nmCryptokit.SendMessage(this.browser, request)
}
nmCryptokit.prototype.getVersion = function () {
  const request = new Object()
  const funcInfo = new Object()
  const randomId = GenerateRandomId()

  funcInfo.function = 'GetVersion'
  funcInfo.params = null
  funcInfo.randomId = randomId

  request.action = 'invoke'
  request.funcInfo = funcInfo

  return nmCryptokit.SendMessage(this.browser, request)
}

nmCryptokit.prototype.getLastErrorDesc = function () {
  const request = new Object()
  const funcInfo = new Object()
  const randomId = GenerateRandomId()

  funcInfo.function = 'GetLastErrorDesc'
  funcInfo.params = null
  funcInfo.randomId = randomId

  request.action = 'invoke'
  request.funcInfo = funcInfo

  return nmCryptokit.SendMessage(this.browser, request)
}
nmCryptokit.prototype.getSealImage = function (bstrP11Name) {
  const request = new Object()
  const funcInfo = new Object()
  const paramArr = new Array()
  const randomId = GenerateRandomId()

  paramArr.push(bstrP11Name)

  funcInfo.function = 'GetSealImage'
  funcInfo.params = paramArr
  funcInfo.randomId = randomId

  request.action = 'invoke'
  request.funcInfo = funcInfo

  return nmCryptokit.SendMessage(this.browser, request)
}
export default nmCryptokit
