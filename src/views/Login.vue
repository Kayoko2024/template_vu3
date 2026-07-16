<script setup>
import { ref, reactive } from 'vue'
import { User, Lock } from '@element-plus/icons-vue'
import axios from "axios";
import {ElMessage} from "element-plus";
import router from "@/router";
import {_login} from "@/api/user";

const emit = defineEmits(['login'])

const loginFormRef = ref(null)
const loading = ref(false)

const loginForm = reactive({
  username: '',
  password: '',
  remember: false
})

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 2, max: 20, message: '用户名长度在 2 到 20 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 2, max: 20, message: '密码长度在 2 到 20 个字符', trigger: 'blur' }
  ]
}

const handleLogin = async () => {
  if (!loginFormRef.value) return
  try {
    await loginFormRef.value.validate()
  } catch {
    return
  }
  loading.value = true
  emit('login', {
    username: loginForm.username,
    password: loginForm.password,
    remember: loginForm.remember
  })

  _login({
    loginName:loginForm.username,
    password:loginForm.password

  }).then(res=>{
    console.info(res)
    if (res.data === null){
      ElMessage.warning('用户名或密码不正确')}
    else {
      ElMessage.success('登录成功');
      router.push({path:'/user/list'})
    }
    loading.value = true
  })


}
</script>

<template>
  <div class="login-page">
    <!-- 背景装饰圆 -->
    <div class="bg-circle bg-circle--1"></div>
    <div class="bg-circle bg-circle--2"></div>
    <div class="bg-circle bg-circle--3"></div>

    <div class="login-card">
      <!-- 左侧品牌区 -->
      <div class="login-card__left">
        <div class="login-card__logo">
          <img src="@/assets/login_title.png" alt="logo" />
        </div>
        <h2 class="login-card__title">后台管理系统</h2>
        <p class="login-card__desc">高效 · 简洁 · 可靠</p>
      </div>

      <!-- 右侧表单区 -->
      <div class="login-card__right">
        <h3 class="login-card__form-title">账号登录</h3>

        <el-form
          ref="loginFormRef"
          :model="loginForm"
          :rules="rules"
          size="large"
          @keyup.enter="handleLogin"
        >
          <el-form-item prop="username">
            <el-input
              v-model="loginForm.username"
              placeholder="请输入用户名"
              :prefix-icon="User"
              clearable
            />
          </el-form-item>

          <el-form-item prop="password">
            <el-input
              v-model="loginForm.password"
              type="password"
              placeholder="请输入密码"
              :prefix-icon="Lock"
              show-password
              clearable
            />
          </el-form-item>

          <div class="login-card__extra">
            <el-checkbox v-model="loginForm.remember">记住密码</el-checkbox>
          </div>

          <el-form-item>
            <el-button
              type="primary"
              class="login-card__btn"
              :loading="loading"
              @click="handleLogin"
            >
              {{ loading ? '登录中...' : '登 录' }}
            </el-button>
          </el-form-item>
        </el-form>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.login-page {
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #e8f0fe 0%, #d4e4fc 30%, #eef2f6 60%, #dfe9f5 100%);
  overflow: hidden;
  position: relative;
}

// 装饰圆
.bg-circle {
  position: absolute;
  border-radius: 50%;
  opacity: 0.3;

  &--1 {
    width: 500px;
    height: 500px;
    background: linear-gradient(135deg, #3b82f6, #60a5fa);
    top: -200px;
    right: -120px;
  }

  &--2 {
    width: 360px;
    height: 360px;
    background: linear-gradient(135deg, #818cf8, #6366f1);
    bottom: -140px;
    left: -80px;
  }

  &--3 {
    width: 200px;
    height: 200px;
    background: linear-gradient(135deg, #a78bfa, #7c3aed);
    top: 50%;
    left: 60px;
    transform: translateY(-50%);
    opacity: 0.15;
  }
}

.login-card {
  position: relative;
  z-index: 1;
  display: flex;
  width: 800px;
  min-height: 460px;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 8px 40px rgba(59, 130, 246, 0.15), 0 2px 8px rgba(0, 0, 0, 0.06);

  &__left {
    flex: 0 0 340px;
    background: linear-gradient(160deg, #3b82f6 0%, #2563eb 40%, #1d4ed8 100%);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 40px;
    color: #fff;
  }

  &__logo {
    width: 100px;
    height: 100px;
    margin-bottom: 24px;

    img {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }
  }

  &__title {
    font-size: 22px;
    font-weight: 600;
    margin: 0 0 10px;
    letter-spacing: 3px;
  }

  &__desc {
    font-size: 14px;
    opacity: 0.75;
    margin: 0;
    letter-spacing: 4px;
  }

  &__right {
    flex: 1;
    background: #fff;
    padding: 50px 48px;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }

  &__form-title {
    font-size: 22px;
    font-weight: 600;
    color: #1e293b;
    margin: 0 0 36px;
  }

  &__extra {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    font-size: 13px;
  }

  &__btn {
    width: 100%;
    font-size: 16px;
    letter-spacing: 6px;
    height: 44px;
    border-radius: 8px;
  }
}

:deep(.el-input__wrapper) {
  border-radius: 8px;
  box-shadow: 0 0 0 1px #e2e8f0 inset;

  &:hover {
    box-shadow: 0 0 0 1px #3b82f6 inset;
  }
}

</style>
