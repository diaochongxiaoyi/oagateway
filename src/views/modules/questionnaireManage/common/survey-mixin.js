/*
 * @Author: leng lengwujun@jxcc.com
 * @Date: 2023-07-19 17:02:31
 * @LastEditors: Please set LastEditors
 * @LastEditTime: 2025-03-20 13:46:28
 * @FilePath: \jxcc-institute-wechat-h5\src\views\survey-manage\commom\survey-mixin.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
export default {
  data() {
    return {
      form: {
        itemList: [],
        data: {}
      }
    }
  },
  methods: {
    fetchById(id) {
      if (id !== '') {
        if (this.type === 'edit') {
          this.$commonGet('survey', 'getInfo', { id }).then(resp => {
            this.form.itemList = this.transToList(resp.result.treeNodeList)
            this.form.title = resp.result.title
            this.form.startTime = resp.result.startTime
            this.form.endTime = resp.result.endTime
            this.form.anonymousLimit = String(resp.result.anonymousLimit)
            this.form.numLimit = resp.result.numLimit === null ? '0' : String(resp.result.numLimit)
            this.form.userList = resp.result.userList
            this.form.userIdList = resp.result.userList.map(item => item.userId)
            this.form.userIdString = resp.result.userList.map(item => item.userId).join(',')
            this.form.userNameList = resp.result.userList.map(item => item.userName).join(',')
            this.form.depUserId = resp.result.feedbackBy
            this.form.depUserName = resp.result.feedbackByName
            this.form.receiveOrg = resp.result.receiveOrg
            this.form.type = String(resp.result.type)
            const list = {}
            this.form.itemList.forEach(item => {
              list[item.prop] = item.rules
            })
            this.formRules = list
          })
        } else if (this.type === 'view') {
          this.$commonGet('survey', 'paperInfo', { id }).then(resp => {
            this.form.itemList = this.transToList(resp.result.treeNodeList)
            this.form.title = resp.result.title
            this.form.startTime = resp.result.startTime
            this.form.endTime = resp.result.endTime
            this.form.anonymousLimit = String(resp.result.anonymousLimit)
            this.form.numLimit = resp.result.numLimit === null ? '0' : String(resp.result.numLimit)
            this.form.userList = resp.result.userList
            this.form.userIdList = resp.result.userList.map(item => item.userId)
            this.form.userIdString = resp.result.userList.map(item => item.userId).join(',')
            this.form.userNameList = resp.result.userList.map(item => item.userName).join(',')
            this.form.depUserId = resp.result.feedbackBy
            this.form.depUserName = resp.result.feedbackByName
            this.form.receiveOrg = resp.result.receiveOrg
            this.form.type = String(resp.result.type)
            console.log(this.form.itemList)
          })
        }
      }
    },
    // 转为radio
    transToRadio(item) {
      const temp = {
        openEditor: false,
        title: item.content,
        options: [],
        isRequire: item.isRequire === 1,
        rules: [{ required: item.isRequire === 1, message: '选择', trigger: 'change' }],
        sort: item.sort,
        type: 'radio',
        id: item.id ? item.id : null,
        prop: 'result' + item.sort
      }
      item.children.map(ele => {
        const child = {
          value: ele.id ? ele.id : null,
          id: ele.id,
          sort: ele.sort,
          label: ele.content,
          supplyFlag: ele.supplyFlag
        }
        if (ele.checked === 1) {
          this.form.data[temp.prop] = ele.id
        }
        temp.options.push(child)
      })
      return temp
    },

    // 转为check
    // 转为check
    transTocheckbox(item) {
      const temp = {
        openEditor: false,
        title: item.content,
        options: [],
        isRequire: item.isRequire === 1,
        rules: [{ required: item.isRequire === 1, message: '选择', trigger: 'change' }],
        sort: item.sort,
        type: 'checkbox',
        id: item.id ? item.id : null,
        prop: 'result' + item.sort,
        maxAnswer: item.maxAnswer ? item.maxAnswer : null,
        minAnswer: item.minAnswer ? item.minAnswer : null
      }
      // prop为一个数列，需特殊处理
      const propString = temp.prop
      const prop = {}
      prop[propString] = []
      this.form.data = Object.assign({}, this.form.data, prop)
      console.log(this.form.data)
      item.children.map(ele => {
        const child = {
          value: ele.id ? ele.id : null,
          id: ele.id,
          sort: ele.sort,
          label: ele.content,
          supplyFlag: ele.supplyFlag
        }
        if (ele.checked === 1) {
          this.form.data[temp.prop].push(ele.id)
        }
        temp.options.push(child)
      })
      return temp
    },

    // 转为单项填空
    transToInput(item) {
      const temp = {
        openEditor: false,
        title: item.content,
        options: [],
        isRequire: item.isRequire === 1,
        rules: [{ required: item.isRequire === 1, message: '请作答', trigger: 'blur' }],
        sort: item.sort,
        type: 'input',
        prop: 'result' + item.sort,
        id: item.id ? item.id : null,
        secType: item.secType === 0 ? 'local' : null,
        showCas: false
      }
      const propString = temp.prop
      const prop = {}
      prop[propString] = ''
      this.form.data = Object.assign({}, this.form.data, prop)
      item.children.map(item => {
        const child = {
          value: item.id ? item.id : null,
          id: item.id,
          sort: item.sort,
          label: item.content
        }
        temp.options.push(child)
      })
      this.form.data[temp.prop] = item.children[0] && item.children[0].content
      if (item.secType === 0) {
        if (item.children[0] && item.children[0].content) {
          this.form.data[temp.prop] = item.children[0].content.replace(/,/g, '/')
        }
      }

      return temp
    },
    // 转为矩阵单选
    transToMatrixRadio(item) {
      const temp = {
        openEditor: false,
        title: item.content,
        isRequire: item.isRequire === 1,
        options: [],
        rowOptions: [],
        rules: [{ required: item.isRequire === 1, message: '选择', trigger: 'change' }],
        sort: item.sort,
        type: 'matrixRadio',
        id: item.id ? item.id : null,
        prop: 'result' + item.sort
      }
      item.children.map((ele, index) => {
        const child = {
          value: null,
          id: ele.id,
          sort: ele.sort,
          label: ele.content
        }
        ele.children.map((grandChild, index) => {
          if (temp.options[index]) {
            temp.options[index].id.push(grandChild.id)
          } else {
            const option = {
              id: [grandChild.id],
              sort: grandChild.sort,
              label: grandChild.content
            }
            temp.options.push(option)
          }
          if (grandChild.checked) {
            child.value = grandChild.id
          }
        })
        temp.rowOptions.push(child)
      })
      return temp
    },
    // 转为矩阵多选
    transToMatrixCheck(item) {
      const temp = {
        openEditor: false,
        title: item.content,
        options: [],
        isRequire: item.isRequire === 1,
        rowOptions: [],
        rules: [{ required: item.isRequire === 1, message: '选择', trigger: 'change' }],
        sort: item.sort,
        type: 'matrixCheckbox',
        id: item.id ? item.id : null,
        prop: 'result' + item.sort
      }
      // 展开第一级
      item.children.map((ele, i) => {
        const child = {
          value: [],
          id: ele.id,
          sort: ele.sort,
          label: ele.content
        }
        // 展开第二级，提取id放入option.id数列保存
        ele.children.map((grandChild, index) => {
          if (temp.options[index]) {
            temp.options[index].id.push(grandChild.id)
          } else {
            const option = {
              value: grandChild.id ? grandChild.id : null,
              id: [grandChild.id],
              sort: grandChild.sort,
              label: grandChild.content
            }
            temp.options.push(option)
          }
          child.value[index] = !!grandChild.checked
        })
        temp.rowOptions.push(child)
      })
      return temp
    },
    transToMulitiInput(item) {
      const temp = {
        openEditor: false,
        title: item.content,
        options: [],
        isRequire: item.isRequire === 1,
        rules: [{ required: item.isRequire === 1, message: '选择', trigger: 'change' }],
        sort: item.sort,
        type: 'mulitiInput',
        id: item.id ? item.id : null,
        prop: 'result' + item.sort,
        // 只有点击了富文本后才会按照title内容重构children，所以此处需赋值
        children: item.children
      }
      return temp
    },
    // 转为SatisfactionScore满意度调查
    transToSatisfactionScore(item) {
      const temp = {
        openEditor: false,
        title: item.content,
        options: [],
        isRequire: item.isRequire === 1,
        rules: [{ required: item.isRequire === 1, message: '选择', trigger: 'change' }],
        sort: item.sort,
        type: 'satisfactionScore',
        id: item.id ? item.id : null,
        prop: 'result' + item.sort
      }
      item.children.map(ele => {
        const child = {
          value: ele.id ? ele.id : null,
          id: ele.id,
          sort: ele.sort,
          label: ele.content,
          scoreValue: ele.score
        }
        if (ele.checked === 1) {
          this.form.data[temp.prop] = ele.id
        }
        temp.options.push(child)
      })
      return temp
    },
    // 转为list
    transToList(tree) {
      const list = []
      tree.map(item => {
        if (item.type === 0) {
          list.push(this.transToRadio(item))
        } else if (item.type === 1) {
          list.push(this.transTocheckbox(item))
        } else if (item.type === 2) {
          list.push(this.transToInput(item))
        } else if (item.type === 3) {
          list.push(this.transToMulitiInput(item))
        } else if (item.type === 4) {
          list.push(this.transToMatrixRadio(item))
        } else if (item.type === 5) {
          list.push(this.transToMatrixCheck(item))
        } else if (item.type === 9) {
          list.push(this.transToSatisfactionScore(item))
        }
      })
      return list
    },
    // 转化matrix
    transMatrix(data, type) {
      const temp = {
        content: data.title,
        type: type,
        isAnswer: 0,
        isRequire: data.isRequire ? 1 : 0,
        children: [],
        level: 0,
        sort: data.sort
        // id: data.id ? data.id : null
      }
      if (data.rowOptions && data.rowOptions.length > 0) {
        data.rowOptions.map((item, index) => {
          const child = {
            content: item.label,
            type: type,
            sort: item.sort ? item.sort : index,
            isAnswer: 0,
            level: 1,
            children: []
            // id: item.id ? item.id : null
          }
          // 塞入孙子节点
          if (data.options && data.options.length > 0) {
            data.options.map(item => {
              const grandChild = {
                content: item.label,
                type: type,
                sort: item.sort ? item.sort : index,
                isAnswer: 1,
                level: 2
                // id: item.id[index] ? item.id[index] : null
              }
              child.children.push(grandChild)
            })
          }
          // 塞入子节点
          temp.children.push(child)
        })
      }
      return temp
    },
    // 转化Radio
    transRadioOrcheckBox(item, type) {
      const temp = {
        content: item.title,
        type: type,
        isAnswer: 0,
        isRequire: item.isRequire ? 1 : 0,
        children: [],
        level: 0,
        sort: item.sort,
        // id: item.id ? item.id : null,
        secType: item.secType === 'local' ? 0 : null
      }
      if (item.options && item.options.length > 0) {
        item.options.map((item, index) => {
          const child = {
            content: item.label,
            type: type,
            sort: item.sort ? item.sort : index,
            isAnswer: 1,
            level: 1
            // id: item.id ? item.id : null
          }
          temp.children.push(child)
        })
      }
      return temp
    },
    transMulitiInput(item, type) {
      const temp = {
        content: item.title,
        type: type,
        isAnswer: 0,
        isRequire: item.isRequire ? 1 : 0,
        children: item.children,
        level: 0,
        sort: item.sort,
        // id: item.id ? item.id : null,
        secType: item.secType === 'local' ? 0 : null
      }
      return temp
    },
    tranSatisfactionScore(item, type) {
      const temp = {
        content: item.title,
        type: type,
        isAnswer: 0,
        isRequire: item.isRequire ? 1 : 0,
        children: [],
        level: 0,
        sort: item.sort,
        // id: item.id ? item.id : null,
        secType: item.secType === 'local' ? 0 : null
      }
      if (item.options && item.options.length > 0) {
        item.options.map((item, index) => {
          const child = {
            content: item.label,
            type: type,
            sort: item.sort ? item.sort : index,
            isAnswer: 1,
            level: 1,
            score: item.scoreValue ? Number(item.scoreValue) : 0
            // id: item.id ? item.id : null
          }
          temp.children.push(child)
        })
      }
      return temp
    },
    // 转化多项选择题
    // 转为树形结构
    transToTree(data) {
      const tree = []
      data.map(item => {
        switch (item.type) {
          case 'radio':
            tree.push(this.transRadioOrcheckBox(item, 0))
            break
          case 'checkbox':
            tree.push(this.transRadioOrcheckBox(item, 1))
            break
          case 'input':
            tree.push(this.transRadioOrcheckBox(item, 2))
            break
          case 'matrixRadio':
            tree.push(this.transMatrix(item, 4))
            break
          case 'matrixCheckbox':
            tree.push(this.transMatrix(item, 5))
            break
          case 'mulitiInput':
            tree.push(this.transMulitiInput(item, 3))
            break
          case 'satisfactionScore':
            tree.push(this.tranSatisfactionScore(item, 9))
            break
        }
      })
      return tree
    }
  }
}
