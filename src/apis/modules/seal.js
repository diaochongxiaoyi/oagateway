/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: lengwujun 9107193+lengwujun@user.noreply.gitee.com
 * @Date: 2025-02-13 15:46:44
 */
const baseUrl = '/oaportal/oaCommon'
export default {
  // 问卷分页查询
  listCurrentUserSealInfo: baseUrl + '/commonSealInfo/listCurrentUserSealInfo',
  savePersonalSeal: baseUrl + '/commonSealInfo/savePersonalSeal',
  saveSealFile: baseUrl + '/commonSealInfo/saveSealFile',
  getBySealCode: baseUrl + '/commonSealInfo/getBySealCode/{sealCode}',
  saveSealImage: baseUrl + '/commonSealInfo/saveSealImage',
  calculateHash: baseUrl + '/commonSealInfo/calculateHash',
  synthesizeOuterSignature: baseUrl + '/commonSealInfo/synthesizeOuterSignature',
  updatePersonalSeal: baseUrl + '/commonSealInfo/updatePersonalSeal',
  deleteById: baseUrl + '/commonSealInfo/deleteById/{id}'
}
