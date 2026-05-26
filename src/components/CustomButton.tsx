import React from 'react';
import { Dimensions, Text, TouchableOpacity, View, StyleProp, ViewStyle, TextStyle } from 'react-native';

interface CustomButtonProps {
    containerStyle?: StyleProp<ViewStyle>;
    label: string;
    textStyle?: StyleProp<TextStyle>;
    onPress?: () => void;
}

const CustomButton: React.FC<CustomButtonProps> = ({
    containerStyle,
    label,
    textStyle,
    onPress,
}) => {
    const { width } = Dimensions.get('window');

    return (
        <View style={containerStyle}>
            <TouchableOpacity onPress={onPress}>
                <View style={{ padding: width * 0.014 }}>
                    <Text style={textStyle}>{label}</Text>
                </View>
            </TouchableOpacity>
        </View>
    );
};

export default CustomButton;
