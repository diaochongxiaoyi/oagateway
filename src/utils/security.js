import JSEncrypt from 'jsencrypt'
import CryptoJS from 'crypto-js'
import store from '@/store'
import { GetSessionStorage } from '@/utils/index'

// //公钥-从基础平台获取 测试
// const publicKey =
//   'MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAsLBUKwPACQ98dsMCJpfv+UYPqBS0YX9gH0bbhxhEd5F/E/jQQCidT9E9xv//eVu2Uh3ZNekLE1ahA9yKDIQGTOQNLvwtsW3+NEjzBAyyeRKovqfHzAAU+c3uqG3rjio7XZa3yC3QT0EmepF28ixl6lxL1Rcwoe4WKjj1TqaqSn7DnH+U1iP2CAlEqDI9VxR1ABAQJ6f39ZEKdY4q21sa9vUMQLDRjOe7OxQEasGj/4m5otRpACreeDydo7VUnPyTAf1gSvMck2umL8I/6rUAt/fMh91DUkIMTr9NFBB/i3VMxKlB7Ox5MxoYdX1Wxx2i8iJGvcx6lZ7PLweqtvxxPQIDAQAB'
// //私钥-从基础平台获取 测试
// const privateKey =
//   'MIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQCwsFQrA8AJD3x2wwIml+/5Rg+oFLRhf2AfRtuHGER3kX8T+NBAKJ1P0T3G//95W7ZSHdk16QsTVqED3IoMhAZM5A0u/C2xbf40SPMEDLJ5Eqi+p8fMABT5ze6obeuOKjtdlrfILdBPQSZ6kXbyLGXqXEvVFzCh7hYqOPVOpqpKfsOcf5TWI/YICUSoMj1XFHUAEBAnp/f1kQp1jirbWxr29QxAsNGM57s7FARqwaP/ibmi1GkAKt54PJ2jtVSc/JMB/WBK8xyTa6Yvwj/qtQC398yH3UNSQgxOv00UEH+LdUzEqUHs7HkzGhh1fVbHHaLyIka9zHqVns8vB6q2/HE9AgMBAAECggEAJfkvjbMXoZrfcBLHMo4y+ArzsHcKsW2TtgUfhzBS/rOZcSxnbXKNJKtesJcyS93HGGzr0udMBxL2NgM+9COnyvy0TKXMGDcAjDIlcHheHyFAfQFIMnLOD0YQBcjh+ELhUWLkCrS18WKaJ3t96dxa5vyBG8IJJLQrtVVae1XcgXfSux8oNQibtVOtCyuJmUTtmu2c2fFGWQpb94fC7YQi4KmC3EYRx7ln4kuV+WXEHIro8ng63TstqlcPtK5d9xPgOWxOiwiSXN1ESNKXTMY3RdSCKbODiiN3jTANdmKdI9v7gbZP1LCaT1Vm4a3jjXTpx/oCiEsE4OWWckkS7CvZwQKBgQD0Zh75vpG5je1GYR7F3SfEqnQOdAMfH6yCq5um45PatnhGquZy14EflyXJ0CaYNC6YVUrIUp7n7AFSI0N+etIOXfsqncGSXlFWEo3WD+iUTWTJWrW0dEwB57kJV4LVLj4Yeej6qZP4wmaxsIC8J0K3MxwsODez0PPN/GvgpTayEQKBgQC5E2j15InFbfYSnmFC709GNgjq3Qbl1+W2MUwhQJ+/rtv7qSYG/3+WidvLUQSwsZ6ImtDnxYTuXARw21advtKLO54sT17FajMjRhoAoYAasvPZ0tjWEPYHMRGqunY6VzvVE6o0H9diSdjbYZJYu4J1Ai+EGNPzbTfEQgxT0OigbQKBgQCy50Zpf0zhTbmROWrzYG7KEhSet+HJGMCJbuGkCxeilMv6vwOusX5+B4DL+Kkn5ZruPBFgDsrv7t0QqWuw3GuDxNwlWBHo+U4E+dQGDOMuHHFYzCQTEsbI5j2XTw4gy5b9B9C6HQSKppPSIug502uM+8b1v7lW0fCGqu61JXuiYQKBgQCy1EN+HVbWMvsrYGgAgjXqVLnnHqzUl/l5Q0cZdlUlpTMgh3+cEXLaJdkAKwfKJ8ZUnqsu2JcqrjUIS5f1EnZkXLXogMTFImnJMqpbY7HhmnqvReGJbpgbuNkmS8eDddj1eWvjs8StT0fAKxZ6sKxMnVEGZese8rCI7Xz13A17PQKBgG8SFS+Zj5cV8dBwg0x/eo38JGH/6V7Z6uUfgEHVR4Fq8HsOT4MNgS06AXjCztH1rwwqHYAMF9aprl+wl/8njG5+CQh4fjDGhIpb3hi78iemigra3wrf1xSuRTF5wk5RKdwPBExz0YBNeVM9xLlRlPGkz/jT+c55iYcW6XmO5blf'

const getPublicKey = () => {
  return store.state.user.publicKey
}

const getPrivateKey = () => {
  return store.state.user.privateKey
}

//公钥-从基础平台获取
const publicKey = getPublicKey()
//私钥-从基础平台获取
const privateKey = getPrivateKey()
// 加密
export function rsaEncrypt(txt) {
  const encryptor = new JSEncrypt()
  encryptor.setPublicKey(publicKey) // 设置公钥
  return encryptor.encrypt(txt) // 对数据进行加密
}

// 解密
export function rsaDecrypt(txt, key) {
  const encryptor = new JSEncrypt()
  encryptor.setPrivateKey(key || privateKey) // 设置私钥
  return encryptor.decrypt(txt) // 对数据进行解密
}
/**
 * DES加密
 * @param {*} keyStr key
 * @param {*} word 明文
 * @returns
 */
export const desEncrypt = (keyStr, word) => {
  const key = CryptoJS.enc.Utf8.parse(keyStr)
  const decrypt = CryptoJS.DES.encrypt(word, key, {
    mode: CryptoJS.mode.ECB,
    padding: CryptoJS.pad.Pkcs7
  })
  return decrypt.toString()
}

/**
 * DES解密
 * @param {*} keyStr key
 * @param {*} word  加密内容
 * @returns
 */
export const desDecrypt = (keyStr, word) => {
  const key = CryptoJS.enc.Utf8.parse(keyStr)
  const decrypt = CryptoJS.DES.decrypt(word, key, {
    mode: CryptoJS.mode.ECB,
    padding: CryptoJS.pad.Pkcs7
  })
  return CryptoJS.enc.Utf8.stringify(decrypt).toString()
}

export function aesEncrypt(keyStr, word) {
  // 设置一个默认值，如果第二个参数为空采用默认值，不为空则采用新设置的密钥
  const key = CryptoJS.enc.Utf8.parse(keyStr)
  const srcs = CryptoJS.enc.Utf8.parse(word)
  const encrypted = CryptoJS.AES.encrypt(srcs, key, {
    mode: CryptoJS.mode.ECB,
    padding: CryptoJS.pad.Pkcs7
  })
  return encrypted.toString()
}

export function aesDecrypt(keyStr, word) {
  const key = CryptoJS.enc.Utf8.parse(keyStr)
  const decrypt = CryptoJS.AES.decrypt(word, key, {
    mode: CryptoJS.mode.ECB,
    padding: CryptoJS.pad.Pkcs7
  })
  return CryptoJS.enc.Utf8.stringify(decrypt).toString()
}

/**
 * 获取32位随机码AES
 * @returns {string}
 */
export function get32RandomNum() {
  const chars = [
    '0',
    '1',
    '2',
    '3',
    '4',
    '5',
    '6',
    '7',
    '8',
    '9',
    'A',
    'B',
    'C',
    'D',
    'E',
    'F',
    'G',
    'H',
    'I',
    'J',
    'K',
    'L',
    'M',
    'N',
    'O',
    'P',
    'Q',
    'R',
    'S',
    'T',
    'U',
    'V',
    'W',
    'X',
    'Y',
    'Z',
    'a',
    'b',
    'c',
    'd',
    'e',
    'f',
    'g',
    'h',
    'i',
    'j',
    'k',
    'l',
    'm',
    'n',
    'o',
    'p',
    'q',
    'r',
    's',
    't',
    'u',
    'v',
    'w',
    'x',
    'y',
    'z'
  ]
  let nums = ''
  for (let i = 0; i < 32; i++) {
    const id = parseInt(Math.random() * 61)
    nums += chars[id]
  }
  return nums
}

//获取密钥对
export function getRsaKeys() {
  return new Promise((resolve, reject) => {
    window.crypto.subtle
      .generateKey(
        {
          name: 'RSA-OAEP',
          modulusLength: 2048, //can be 1024, 2048, or 4096
          publicExponent: new Uint8Array([0x01, 0x00, 0x01]),
          hash: { name: 'SHA-512' } //can be "SHA-1", "SHA-256", "SHA-384", or "SHA-512"
        },
        true, //whether the key is extractable (i.e. can be used in exportKey)
        ['encrypt', 'decrypt'] //must be ["encrypt", "decrypt"] or ["wrapKey", "unwrapKey"]
      )
      .then(function (key) {
        window.crypto.subtle
          .exportKey('pkcs8', key.privateKey)
          .then(function (keydata1) {
            window.crypto.subtle
              .exportKey('spki', key.publicKey)
              .then(function (keydata2) {
                const privateKey = RSA2text(keydata1, 1)
                const publicKey = RSA2text(keydata2)
                resolve({ privateKey, publicKey })
              })
              .catch(function (err) {
                reject(err)
              })
          })
          .catch(function (err) {
            reject(err)
          })
      })
      .catch(function (err) {
        reject(err)
      })
  })
}
function RSA2text(buffer, isPrivate = 0) {
  let binary = ''
  const bytes = new Uint8Array(buffer)
  const len = bytes.byteLength
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  const base64 = window.btoa(binary)

  // eslint-disable-next-line no-control-regex
  const text = base64.replace(/[^\x00-\xff]/g, '$&\x01').replace(/.{64}\x01?/g, '$&\n')

  return text
}
