import request from "@/utils/request";
import axios from "axios";

export const userInfoService = () => request.get('/api/user/getUserInfo')

export const _login = (user) => request.post('/api/user/login',user)

export const _pageListUser = (query) => request.get('/api/user/pageList',{params:query})

export const _removeUserById = (id) =>request.get('/api/user/removeById/'+id)

export const _removeUserByIds =(obj)=>request.post('/api/user/removeByIds',obj)

export const _updateUser =(user)=>request.post('/api/user/update',user)

export const _addUser =(user)=>request.post('/api/user/add',user)

export const _listAllUser = () => request.get('/api/user/listAll')