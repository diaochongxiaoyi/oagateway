<template>
  <el-dialog title="会签人员" :visible.sync="userListDialog" width="600px" append-to-body>
    <div>
      <el-tag v-for="item in userList" :key="item.id" class="approve-form__add-sign-user">
        {{ item.name }}
      </el-tag>
    </div>
    <span slot="footer">
      <el-button @click="userListDialog = false">关闭</el-button>
    </span>
  </el-dialog>
</template>
<script>
export default {
  name: 'ShowUsersDialog',
  data() {
    return {
      userListDialog: false,
      userList: []
    }
  },
  methods: {
    show(userList) {
      this.userListDialog = true
      this.userList = userList
    }
  }
}
</script>
