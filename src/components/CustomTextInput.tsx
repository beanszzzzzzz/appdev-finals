import React from 'react';
import {
    Dimensions,
    Text,
    TextInput,
    View,
    StyleProp,
    ViewStyle,
    TextStyle,
} from 'react-native';

interface CustomTextInputProps {
    placeholder?: string;
    label?: string;
    labelStyle?: StyleProp<TextStyle>;
    value: string;
    onChangeText: (text: string) => void;
    containerStyle?: StyleProp<ViewStyle>;
    textStyle?: StyleProp<TextStyle>;
}

const CustomTextInput: React.FC<CustomTextInputProps> = ({
    placeholder,
    label,
    labelStyle,
    value,
    onChangeText,
    containerStyle,
    textStyle,
}) => {
    const { width } = Dimensions.get('window');

    return (
        <View style={containerStyle}>
            <Text style={labelStyle}>{label}</Text>
            <TextInput
                placeholder={placeholder}
                value={value}
                onChangeText={onChangeText}
                style={[
                    textStyle,
                    {
                        width: width * 0.9,
                        borderBottomWidth: 1,
                    },
                ]}
            />
        </View>
    );
};

export default CustomTextInput;
