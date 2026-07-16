<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import {
  _addUser,
  _pageListUser,
  _removeUserById,
  _removeUserByIds,
  _updateUser,
  _listAllUser
} from "@/api/user";
import { Plus, Delete, Edit } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from "element-plus";
import * as echarts from 'echarts';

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
  remark: '',
  role: 'student'
})
const imageUrl = ref('')

// ECharts 实例
let barChartInstance = null  // 柱状图实例
let pieChartInstance = null  // 饼图实例
const chartData = ref([])    // 统一统计数据 [{name, value}]

// ========== 分页列表查询 ==========
const getUsers = () => {
  const user = {
    pageNo: pageNo.value,
    pageSize: pageSize.value,
    loginName: loginName.value
  }
  _pageListUser(user).then(res => {
    users.value = res.data.records
    totals.value = res.data.total
    // 列表刷新后同步更新统计图表
    getRoleStat()
  }).catch(() => {
    ElMessage.error('用户列表加载失败')
  })
}

// ========== 角色统计（双图共用一份数据） ==========
const getRoleStat = () => {
  _listAllUser().then(res => {
    const allUserList = res.data || []
    const groupObj = {}

    allUserList.forEach(item => {
      const roleName = item.role || '未分配角色'
      groupObj[roleName] = (groupObj[roleName] || 0) + 1
    })

    chartData.value = Object.keys(groupObj).map(key => ({
      name: key,
      value: groupObj[key]
    }))

    // 同时渲染两个图表
    renderBarChart()
    renderPieChart()
  }).catch(() => {
    ElMessage.error('统计数据加载失败')
  })
}

// ========== 渲染柱状图 ==========
const renderBarChart = () => {
  const dom = document.getElementById('barChart')
  if (!dom) return

  if (barChartInstance) barChartInstance.dispose()
  barChartInstance = echarts.init(dom)

  const xAxisData = chartData.value.map(item => item.name)
  const seriesData = chartData.value.map(item => item.value)

  const option = {
    title: {
      text: '各角色用户数量柱状图',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      formatter: '{b}: {c}人'
    },
    xAxis: {
      type: 'category',
      data: xAxisData,
      axisLabel: { interval: 0 }
    },
    yAxis: {
      type: 'value',
      name: '人数'
    },
    series: [
      {
        name: '用户数量',
        type: 'bar',
        data: seriesData,
        barWidth: '40%',
        itemStyle: {
          color: '#409EFF'
        }
      }
    ]
  }
  barChartInstance.setOption(option)
}

// ========== 渲染饼图 ==========
const renderPieChart = () => {
  const dom = document.getElementById('pieChart')
  if (!dom) return

  if (pieChartInstance) pieChartInstance.dispose()
  pieChartInstance = echarts.init(dom)

  const option = {
    title: {
      text: '各角色用户占比饼图',
      left: 'center'
    },
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c}人 ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '用户数量',
        type: 'pie',
        radius: '50%',
        data: chartData.value,
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  }
  pieChartInstance.setOption(option)
}

// 窗口自适应
const handleResize = () => {
  barChartInstance?.resize()
  pieChartInstance?.resize()
}

// ========== 分页 ==========
const handleSizeChange = (value) => {
  pageSize.value = value
  getUsers()
}

const handleCurrentChange = (value) => {
  pageNo.value = value
  getUsers()
}

// ========== 删除 ==========
const removeUser = (row) => {
  ElMessageBox.confirm(
      '删除后数据无法恢复，是否继续',
      '警告',
      { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' }
  ).then(() => {
    _removeUserById(row.id).then(res => {
      if (res.data) {
        ElMessage.success('删除成功')
        getUsers()
      }
    })
  }).catch(() => {})
}

const selectChange = (objs) => {
  removeIds.value = objs.map(user => user.id)
}

const removeUsers = () => {
  if (removeIds.value.length === 0) {
    ElMessage.warning('请先选择要删除的用户')
    return
  }
  ElMessageBox.confirm(
      '删除后数据无法恢复，是否继续',
      '警告',
      { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' }
  ).then(() => {
    _removeUserByIds({ ids: removeIds.value }).then(res => {
      if (res.data) {
        ElMessage.success('删除成功')
        getUsers()
      }
    })
  }).catch(() => {})
}

// ========== 编辑 ==========
const showUpdateDialog = (obj) => {
  selectUser.value = JSON.parse(JSON.stringify(obj))
  imageUrl.value = ''
  // 统一使用数据库字段 avater
  if (selectUser.value.avater) {
    imageUrl.value = 'http://127.0.0.1:8080' + selectUser.value.avater
  }
  dialogVisible.value = true
}

const updateUser = () => {
  _updateUser(selectUser.value).then(res => {
    ElMessage.success('修改成功')
    dialogVisible.value = false
    getUsers()
  })
}

// ========== 新增 ==========
const handleAdd = () => {
  addUserForm.value = {
    loginName: '',
    password: '',
    remark: '',
    role: 'student'
  }
  addDialogVisible.value = true
}

const handleAddSubmit = () => {
  if (!addUserForm.value.loginName?.trim()) {
    ElMessage.warning('请输入用户名')
    return
  }
  if (!addUserForm.value.password?.trim()) {
    ElMessage.warning('请输入密码')
    return
  }

  _addUser(addUserForm.value).then(res => {
    if (res.data) {
      ElMessage.success('添加用户成功')
      addDialogVisible.value = false
      getUsers()
    }
  })
}

// ========== 弹窗关闭 ==========
const handleClose = (done) => done()
const handleAddClose = (done) => done()

// ========== 搜索 ==========
const handleSearch = () => {
  pageNo.value = 1
  getUsers()
}

// ========== 头像上传 ==========
const handleAvatarSuccess = (response, uploadFile) => {
  imageUrl.value = URL.createObjectURL(uploadFile.raw)
  selectUser.value.avatar = response.url // 匹配数据库 avater 字段
}

const beforeAvatarUpload = (rawFile) => true

// ========== 生命周期 ==========
onMounted(() => {
  getUsers()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  // 销毁两个图表实例，防止内存泄漏
  if (barChartInstance) {
    barChartInstance.dispose()
    barChartInstance = null
  }
  if (pieChartInstance) {
    pieChartInstance.dispose()
    pieChartInstance = null
  }
})
</script>

<template>
  <el-card class="page-container">
    <template #header>
      <div class="header">
        <span>用户列表</span>
      </div>
    </template>

    <!-- 双图布局：左柱状图、右饼图 -->
    <el-row :gutter="20" style="margin-bottom: 20px;">
      <el-col :span="12">
        <div id="barChart" style="width: 100%; height: 400px;"></div>
      </el-col>
      <el-col :span="12">
        <div id="pieChart" style="width: 100%; height: 400px;"></div>
      </el-col>
    </el-row>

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
        <el-col :span="12" style="text-align: right">
          <el-button type="primary" @click="handleAdd">添加用户</el-button>
          <el-button type="danger" @click="removeUsers">删除选中</el-button>
        </el-col>
      </el-row>

      <el-table @selection-change="selectChange" :data="users" style="width: 100%">
        <el-table-column type="selection" />
        <el-table-column prop="loginName" label="用户名" />
        <el-table-column prop="password" label="密码" />
        <el-table-column prop="role" label="角色" />
        <el-table-column prop="remark" label="备注" />
        <el-table-column label="头像">
          <template #default="scope">
            <el-avatar
                :size="50"
                :src="scope.row.avatar ? 'http://127.0.0.1:8080' + scope.row.avatar : ''"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作">
          <template #default="scope">
            <el-button type="danger" :icon="Delete" circle @click="removeUser(scope.row)" />
            <el-button type="primary" :icon="Edit" circle @click="showUpdateDialog(scope.row)" />
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
          v-model:current-page="pageNo"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :background="true"
          layout="total, sizes, prev, pager, next, jumper"
          :total="totals"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
      />
    </div>

    <!-- 修改用户弹窗 -->
    <el-dialog
        v-model="dialogVisible"
        title="修改用户"
        width="500"
        :before-close="handleClose"
    >
      <el-form label-width="auto" style="max-width: 600px">
        <el-form-item label="用户名">
          <el-input readonly v-model="selectUser.loginName" />
        </el-form-item>
        <el-form-item label="角色">
          <el-select v-model="selectUser.role" placeholder="选择角色">
            <el-option label="管理员" value="admin" />
            <el-option label="教师" value="teacher" />
            <el-option label="学生" value="student" />
          </el-select>
        </el-form-item>
        <el-form-item label="密码">
          <el-input v-model="selectUser.password" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="selectUser.remark" />
        </el-form-item>
        <el-form-item label="头像">
          <el-upload
              class="avatar-uploader"
              action="/api/file/upload"
              :show-file-list="false"
              :on-success="handleAvatarSuccess"
              :before-upload="beforeAvatarUpload"
          >
            <img v-if="imageUrl" :src="imageUrl" class="avatar" />
            <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
          </el-upload>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="updateUser">保存</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 添加用户弹窗 -->
    <el-dialog
        v-model="addDialogVisible"
        title="添加用户"
        width="500"
        :before-close="handleAddClose"
    >
      <el-form label-width="auto" style="max-width: 600px">
        <el-form-item label="用户名">
          <el-input v-model="addUserForm.loginName" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="角色">
          <el-select v-model="addUserForm.role" placeholder="选择角色">
            <el-option label="管理员" value="admin" />
            <el-option label="教师" value="teacher" />
            <el-option label="学生" value="student" />
          </el-select>
        </el-form-item>
        <el-form-item label="密码">
          <el-input v-model="addUserForm.password" placeholder="请输入密码" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="addUserForm.remark" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="addDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleAddSubmit">确认添加</el-button>
        </div>
      </template>
    </el-dialog>
  </el-card>
</template>

<style scoped lang="scss">
.avatar-uploader .avatar {
  width: 178px;
  height: 178px;
  display: block;
}

.avatar-uploader .el-upload {
  border: 1px dashed var(--el-border-color);
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
}

.avatar-uploader .el-upload:hover {
  border-color: var(--el-color-primary);
}

.el-icon.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 178px;
  height: 178px;
  text-align: center;
  line-height: 178px;
}
</style>