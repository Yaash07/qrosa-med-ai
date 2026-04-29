import tensorflow as tf
from tensorflow.keras.applications import ResNet50


def build_model(n_classes, input_shape=(128, 128, 3)):

    # 🔥 Load pretrained ResNet50
    base_model = ResNet50(
        weights='imagenet',
        include_top=False,
        input_shape=input_shape
    )

    # ❗ Freeze base layers initially
    for layer in base_model.layers:
        layer.trainable = False

    # 🔥 Custom head (Grad-CAM friendly)
    x = base_model.output
    x = tf.keras.layers.GlobalAveragePooling2D()(x)

    x = tf.keras.layers.BatchNormalization()(x)

    x = tf.keras.layers.Dense(256, activation='relu')(x)
    x = tf.keras.layers.Dropout(0.5)(x)

    x = tf.keras.layers.Dense(128, activation='relu')(x)
    x = tf.keras.layers.Dropout(0.3)(x)

    outputs = tf.keras.layers.Dense(n_classes, activation='softmax')(x)

    model = tf.keras.Model(inputs=base_model.input, outputs=outputs)

    return model