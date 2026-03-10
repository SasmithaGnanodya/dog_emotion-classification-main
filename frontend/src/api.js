const API_URL = "http://localhost:8000";

export const predictEmotion = async (imageFile) => {
  const formData = new FormData();
  formData.append("file", imageFile);

  const response = await fetch(`${API_URL}/predict`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error("Prediction failed");
  }

  return response.json();
};

export const predictAudioEmotion = async (audioFile) => {
  const formData = new FormData();
  formData.append("file", audioFile);

  const response = await fetch(`${API_URL}/predict-audio`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error("Audio prediction failed");
  }

  return response.json();
};
