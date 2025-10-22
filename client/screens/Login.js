import { View, Text } from 'react-native'
import React from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import Loginform from '../components/login/Loginform'

const Login = () => {
  return (
    <SafeAreaView>
        <Loginform/>
    </SafeAreaView>
  )
}

export default Login