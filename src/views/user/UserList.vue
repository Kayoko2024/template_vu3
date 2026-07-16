<script setup>
import {ref} from "vue";
import {_addUser, _pageListUser, _removeUserById, _removeUserByIds, _updateUser} from "@/api/user";
import {
  Check,
  Delete,
  Edit,
  Message,
  Search,
  Star,
} from '@element-plus/icons-vue'
import {ElMessage, ElMessageBox} from "element-plus";

const loading = ref(false)
const pageNo = ref(1)
const pageSize = ref(10)
const loginName = ref('')
const users = ref([])
const totals = ref(0)
const removeIds = ref([])
const dialogVisible = ref(false)
const selectUser = ref({})
const addDialogVisible = ref(false)
const addUserForm = ref({
  loginName: '',
  password: '',
  remark: ''
})

const getUsers = () =>{
  const user = {
    pageNo:pageNo.value,
    pageSize:pageSize.value,
    loginName:loginName.value
  }
  _pageListUser(user).then(
      res => {
        users.value = res.data.records
        totals.value = res.data.total
      }
  )
}
getUsers()

const handleSizeChange =(value)=>{
  pageSize.value= value;
  getUsers()
}

const handleCurrentChange=(value)=>{
  pageNo.value= value
  getUsers()
}

const removeUser=(row)=>{
  ElMessageBox.confirm(
      '删除后数据无法恢复，是否继续',
      '警告',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
  )
      .then(() => {
        _removeUserById(row.id).then(res => {
          if(res.data){
            ElMessage({
              type: 'success',
              message: '删除成功',
            })
            getUsers()
          }
        })
      })
      .catch(() => {
      })
}

const selectChange=(objs)=>{
  removeIds.value=objs.map(user => user.id)
}

const removeUsers=()=>{
  ElMessageBox.confirm(
      '删除后数据无法恢复，是否继续',
      '警告',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
  )
      .then(() => {
        _removeUserByIds({ids:removeIds.value}).then(res => {
          if(res.data){
            ElMessage({
              type: 'success',
              message: '删除成功',
            })
            getUsers()
          }
        })
      })
      .catch(() => {
      })
}

const showUpdateDialog=(obj)=>{
  selectUser.value=JSON.parse(JSON.stringify(obj));
  dialogVisible.value=true
}

const showAddDialog=(obj)=>{
  selectUser.value=JSON.parse(JSON.stringify(obj));
  dialogVisible.value=true
}

const updateUser=()=>{
  _updateUser(selectUser.value).then(res=>{
    ElMessage({
      type: 'success',
      message: '修改成功',
    })
    dialogVisible.value = false
    getUsers()
  })
}

const handleAdd = () => {
  // 重置表单
  addUserForm.value = {
    loginName: '',
    password: '',
    remark: ''
  }
  addDialogVisible.value = true
}

const handleAddSubmit = () => {
  if(!addUserForm.value.loginName?.trim()){
    ElMessage.warning('请输入用户名')
    return
  }
  if(!addUserForm.value.password?.trim()){
    ElMessage.warning('请输入密码')
    return
  }

  _addUser(addUserForm.value).then(res => {
    if(res.data){
      ElMessage.success('添加用户成功')
      addDialogVisible.value = false
      getUsers()
    }
  })
}

// 弹窗关闭回调
const handleClose = (done) => {
  done()
}
const handleAddClose = (done) => {
  done()
}

const handleSearch = () => {
  pageNo.value = 1
  getUsers()
}


</script>

<template>
  <el-card class="page-container">
    <template #header>
      <div class="header">
        <span>用户列表</span>
      </div>
    </template>
    <div>
      <el-row>
        <el-col :span="12">
          <el-form :inline="true" class="demo-form-inline">
            <el-form-item label="关键字">
              <el-input
                  v-model="loginName"
                  placeholder="请输入用户名查询"
                  clearable
                  @clear="handleSearch"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleSearch">查询</el-button>
            </el-form-item>

          </el-form>
        </el-col>
        <el-col :span="12" style="text-align:right">
          <el-button type="primary" @click="handleAdd">添加用户</el-button>
          <el-button type="danger" @click="removeUsers">删除选中</el-button>
        </el-col>
      </el-row>

      <el-table @selection-change="selectChange" :data="users" style="width: 100%">
        <el-table-column type="selection"/>
        <el-table-column prop="loginName" label="用户名" />
        <el-table-column prop="password" label="密码" />
        <el-table-column prop="remark" label="备注" />
        <el-table-column label="操作">
          <template #default="scope">

            <el-button type="danger" :icon="Delete" circle  @click="removeUser(scope.row)"/>
            <el-button type="primary" :icon="Edit" circle  @click="showUpdateDialog(scope.row)"/>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination
          v-model:current-page="pageNo"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :size="size"
          :background="true"
          layout="total, sizes, prev, pager, next, jumper"
          :total="totals"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
      />
    </div>
    <!--用户编辑框-->
    <el-dialog
        v-model="dialogVisible"
        title="修改用户"
        width="500"
        :before-close="handleClose"
    >
      <span>
        <el-form  label-width="auto" style="max-width: 600px">
          <el-form-item label="用户名">
            <el-input readonly v-model="selectUser.loginName"/>
          </el-form-item>
          <el-form-item label="密码">
            <el-input  v-model="selectUser.password"/>
          </el-form-item>
          <el-form-item label="备注">
            <el-input  v-model="selectUser.remark"/>
          </el-form-item>
        </el-form>
      </span>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="updateUser">
            保存
          </el-button>
        </div>
      </template>
    </el-dialog>
    <!--添加用户对话框-->
    <el-dialog
        v-model="addDialogVisible"
        title="添加用户"
        width="500"
        :before-close="handleAddClose"
    >
      <el-form label-width="auto" style="max-width: 600px">
        <el-form-item label="用户名">
          <el-input v-model="addUserForm.loginName" placeholder="请输入用户名"/>
        </el-form-item>
        <el-form-item label="密码">
          <el-input v-model="addUserForm.password" placeholder="请输入密码"/>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="addUserForm.remark" placeholder="请输入备注"/>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="addDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleAddSubmit">
            确认添加
          </el-button>
        </div>
      </template>
    </el-dialog>
  </el-card>
</template>

<style scoped lang="scss">
</style>
