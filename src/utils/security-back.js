import CryptoJS from 'crypto-js'
import JSEncrypt from 'jsencrypt'

const privateKey =
  'MIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQCwsFQrA8AJD3x2wwIml+/5Rg+oFLRhf2AfRtuHGER3kX8T+NBAKJ1P0T3G//95W7ZSHdk16QsTVqED3IoMhAZM5A0u/C2xbf40SPMEDLJ5Eqi+p8fMABT5ze6obeuOKjtdlrfILdBPQSZ6kXbyLGXqXEvVFzCh7hYqOPVOpqpKfsOcf5TWI/YICUSoMj1XFHUAEBAnp/f1kQp1jirbWxr29QxAsNGM57s7FARqwaP/ibmi1GkAKt54PJ2jtVSc/JMB/WBK8xyTa6Yvwj/qtQC398yH3UNSQgxOv00UEH+LdUzEqUHs7HkzGhh1fVbHHaLyIka9zHqVns8vB6q2/HE9AgMBAAECggEAJfkvjbMXoZrfcBLHMo4y+ArzsHcKsW2TtgUfhzBS/rOZcSxnbXKNJKtesJcyS93HGGzr0udMBxL2NgM+9COnyvy0TKXMGDcAjDIlcHheHyFAfQFIMnLOD0YQBcjh+ELhUWLkCrS18WKaJ3t96dxa5vyBG8IJJLQrtVVae1XcgXfSux8oNQibtVOtCyuJmUTtmu2c2fFGWQpb94fC7YQi4KmC3EYRx7ln4kuV+WXEHIro8ng63TstqlcPtK5d9xPgOWxOiwiSXN1ESNKXTMY3RdSCKbODiiN3jTANdmKdI9v7gbZP1LCaT1Vm4a3jjXTpx/oCiEsE4OWWckkS7CvZwQKBgQD0Zh75vpG5je1GYR7F3SfEqnQOdAMfH6yCq5um45PatnhGquZy14EflyXJ0CaYNC6YVUrIUp7n7AFSI0N+etIOXfsqncGSXlFWEo3WD+iUTWTJWrW0dEwB57kJV4LVLj4Yeej6qZP4wmaxsIC8J0K3MxwsODez0PPN/GvgpTayEQKBgQC5E2j15InFbfYSnmFC709GNgjq3Qbl1+W2MUwhQJ+/rtv7qSYG/3+WidvLUQSwsZ6ImtDnxYTuXARw21advtKLO54sT17FajMjRhoAoYAasvPZ0tjWEPYHMRGqunY6VzvVE6o0H9diSdjbYZJYu4J1Ai+EGNPzbTfEQgxT0OigbQKBgQCy50Zpf0zhTbmROWrzYG7KEhSet+HJGMCJbuGkCxeilMv6vwOusX5+B4DL+Kkn5ZruPBFgDsrv7t0QqWuw3GuDxNwlWBHo+U4E+dQGDOMuHHFYzCQTEsbI5j2XTw4gy5b9B9C6HQSKppPSIug502uM+8b1v7lW0fCGqu61JXuiYQKBgQCy1EN+HVbWMvsrYGgAgjXqVLnnHqzUl/l5Q0cZdlUlpTMgh3+cEXLaJdkAKwfKJ8ZUnqsu2JcqrjUIS5f1EnZkXLXogMTFImnJMqpbY7HhmnqvReGJbpgbuNkmS8eDddj1eWvjs8StT0fAKxZ6sKxMnVEGZese8rCI7Xz13A17PQKBgG8SFS+Zj5cV8dBwg0x/eo38JGH/6V7Z6uUfgEHVR4Fq8HsOT4MNgS06AXjCztH1rwwqHYAMF9aprl+wl/8njG5+CQh4fjDGhIpb3hi78iemigra3wrf1xSuRTF5wk5RKdwPBExz0YBNeVM9xLlRlPGkz/jT+c55iYcW6XmO5blf'

const publicKey =
  'MIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQCwsFQrA8AJD3x2wwIml+/5Rg+oFLRhf2AfRtuHGER3kX8T+NBAKJ1P0T3G//95W7ZSHdk16QsTVqED3IoMhAZM5A0u/C2xbf40SPMEDLJ5Eqi+p8fMABT5ze6obeuOKjtdlrfILdBPQSZ6kXbyLGXqXEvVFzCh7hYqOPVOpqpKfsOcf5TWI/YICUSoMj1XFHUAEBAnp/f1kQp1jirbWxr29QxAsNGM57s7FARqwaP/ibmi1GkAKt54PJ2jtVSc/JMB/WBK8xyTa6Yvwj/qtQC398yH3UNSQgxOv00UEH+LdUzEqUHs7HkzGhh1fVbHHaLyIka9zHqVns8vB6q2/HE9AgMBAAECggEAJfkvjbMXoZrfcBLHMo4y+ArzsHcKsW2TtgUfhzBS/rOZcSxnbXKNJKtesJcyS93HGGzr0udMBxL2NgM+9COnyvy0TKXMGDcAjDIlcHheHyFAfQFIMnLOD0YQBcjh+ELhUWLkCrS18WKaJ3t96dxa5vyBG8IJJLQrtVVae1XcgXfSux8oNQibtVOtCyuJmUTtmu2c2fFGWQpb94fC7YQi4KmC3EYRx7ln4kuV+WXEHIro8ng63TstqlcPtK5d9xPgOWxOiwiSXN1ESNKXTMY3RdSCKbODiiN3jTANdmKdI9v7gbZP1LCaT1Vm4a3jjXTpx/oCiEsE4OWWckkS7CvZwQKBgQD0Zh75vpG5je1GYR7F3SfEqnQOdAMfH6yCq5um45PatnhGquZy14EflyXJ0CaYNC6YVUrIUp7n7AFSI0N+etIOXfsqncGSXlFWEo3WD+iUTWTJWrW0dEwB57kJV4LVLj4Yeej6qZP4wmaxsIC8J0K3MxwsODez0PPN/GvgpTayEQKBgQC5E2j15InFbfYSnmFC709GNgjq3Qbl1+W2MUwhQJ+/rtv7qSYG/3+WidvLUQSwsZ6ImtDnxYTuXARw21advtKLO54sT17FajMjRhoAoYAasvPZ0tjWEPYHMRGqunY6VzvVE6o0H9diSdjbYZJYu4J1Ai+EGNPzbTfEQgxT0OigbQKBgQCy50Zpf0zhTbmROWrzYG7KEhSet+HJGMCJbuGkCxeilMv6vwOusX5+B4DL+Kkn5ZruPBFgDsrv7t0QqWuw3GuDxNwlWBHo+U4E+dQGDOMuHHFYzCQTEsbI5j2XTw4gy5b9B9C6HQSKppPSIug502uM+8b1v7lW0fCGqu61JXuiYQKBgQCy1EN+HVbWMvsrYGgAgjXqVLnnHqzUl/l5Q0cZdlUlpTMgh3+cEXLaJdkAKwfKJ8ZUnqsu2JcqrjUIS5f1EnZkXLXogMTFImnJMqpbY7HhmnqvReGJbpgbuNkmS8eDddj1eWvjs8StT0fAKxZ6sKxMnVEGZese8rCI7Xz13A17PQKBgG8SFS+Zj5cV8dBwg0x/eo38JGH/6V7Z6uUfgEHVR4Fq8HsOT4MNgS06AXjCztH1rwwqHYAMF9aprl+wl/8njG5+CQh4fjDGhIpb3hi78iemigra3wrf1xSuRTF5wk5RKdwPBExz0YBNeVM9xLlRlPGkz/jT+c55iYcW6XmO5blf'
/**
 * RSA加密
 * @param {*} publicKey 公钥
 * @param {*} txt 内容
 * @returns
 */
export const rsaEncrypt = (publicKey, txt) => {
  const encryptor = new JSEncrypt()
  // 设置公钥
  encryptor.setPublicKey(publicKey)
  return encryptor.encrypt(txt)
}
/**
 * RSA解密
 * @param {*} privateKey 私钥
 * @param {*} txt 内容
 * @returns
 */
export const rsaDecrypt = (privateKey, txt) => {
  const encryptor = new JSEncrypt()
  // 设置私钥
  encryptor.setPrivateKey(privateKey)
  return encryptor.decrypt(txt)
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
/**
 * AES加密
 * @param {*} keyStr key
 * @param {*} word 明文
 * @returns
 */
export const aesEncrypt = (keyStr, word) => {
  const key = CryptoJS.enc.Utf8.parse(keyStr)
  const srcs = CryptoJS.enc.Utf8.parse(word)
  const encrypted = CryptoJS.AES.encrypt(srcs, key, {
    mode: CryptoJS.mode.ECB,
    padding: CryptoJS.pad.Pkcs7
  })
  return encrypted.toString()
}
/**
 * AES解密
 * @param {*} keyStr key
 * @param {*} word 加密内容
 * @returns
 */
export const aesDecrypt = (keyStr, word) => {
  const key = CryptoJS.enc.Utf8.parse(keyStr)
  const decrypt = CryptoJS.AES.decrypt(word, key, {
    mode: CryptoJS.mode.ECB,
    padding: CryptoJS.pad.Pkcs7
  })
  return CryptoJS.enc.Utf8.stringify(decrypt).toString()
}

/**
 * MD5摘要
 * @param {*} data
 * @returns
 */
export const MD5 = data => {
  return CryptoJS.MD5(data).toString()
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

/**
 * 登录密码加密逻辑
 * @param {*} username 用户名
 * @param {*} password 密码
 * @returns
 */
export const loginPwdEncrypt = (username, password) => {
  const u = CryptoJS.MD5(username).toString().toUpperCase()
  const key = CryptoJS.enc.Base64.stringify(CryptoJS.enc.Utf8.parse(u))
  return desEncrypt(key, password)
}

/**
 * base64解码
 * @param {*} str
 * @returns
 */
export const base64Decode = str => {
  return CryptoJS.enc.Base64.parse(str).toString(CryptoJS.enc.Utf8)
}

/**
 * base64编码
 * @param {*} str
 * @returns
 */
export const base64Encode = str => {
  return CryptoJS.enc.Base64.stringify(CryptoJS.enc.Utf8.parse(str))
}
