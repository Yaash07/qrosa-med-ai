import 'dart:convert';
import 'dart:io';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'package:http/http.dart' as http;

void main() {
  runApp(MyApp());
}

class MyApp extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      theme: ThemeData.dark().copyWith(
        scaffoldBackgroundColor: Color(0xFF0A0F1E),
        primaryColor: Colors.blueAccent,
      ),
      home: HomeScreen(),
      debugShowCheckedModeBanner: false,
    );
  }
}

class HomeScreen extends StatefulWidget {
  @override
  _HomeScreenState createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  File? _image;
  String label = "";
  double confidence = 0;
  String description = "";
  String action = "";
  String heatmapBase64 = "";

  Future pickImage() async {
    final picked = await ImagePicker().pickImage(source: ImageSource.gallery);
    if (picked != null) {
      setState(() => _image = File(picked.path));
    }
  }

  Future uploadImage() async {
    if (_image == null) return;

    var request = http.MultipartRequest(
      'POST',
      Uri.parse("http://YOUR_API_URL/predict/"),
    );

    request.files.add(await http.MultipartFile.fromPath('file', _image!.path));

    var response = await request.send();
    var res = await http.Response.fromStream(response);
    var data = jsonDecode(res.body);

    setState(() {
      label = data['label'];
      confidence = data['confidence'];
      description = data['description'];
      action = data['action'];
      heatmapBase64 = data['heatmap'];
    });
  }

  Widget buildCard(String title, Widget child) {
    return Container(
      margin: EdgeInsets.symmetric(vertical: 10),
      padding: EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Color(0xFF12182B),
        borderRadius: BorderRadius.circular(15),
        boxShadow: [
          BoxShadow(color: Colors.black26, blurRadius: 6)
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(title,
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
          SizedBox(height: 10),
          child
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text("Q-ROSA Medical AI"),
        centerTitle: true,
      ),
      body: Padding(
        padding: EdgeInsets.all(16),
        child: ListView(
          children: [

            // IMAGE PICKER
            ElevatedButton.icon(
              onPressed: pickImage,
              icon: Icon(Icons.image),
              label: Text("Select Image"),
              style: ElevatedButton.styleFrom(
                padding: EdgeInsets.symmetric(vertical: 14),
                shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12)),
              ),
            ),

            SizedBox(height: 15),

            if (_image != null)
              ClipRRect(
                borderRadius: BorderRadius.circular(12),
                child: Image.file(_image!, height: 200, fit: BoxFit.cover),
              ),

            SizedBox(height: 15),

            // ANALYZE BUTTON
            ElevatedButton.icon(
              onPressed: uploadImage,
              icon: Icon(Icons.analytics),
              label: Text("Analyze Image"),
              style: ElevatedButton.styleFrom(
                backgroundColor: Colors.green,
                padding: EdgeInsets.symmetric(vertical: 14),
                shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12)),
              ),
            ),

            SizedBox(height: 20),

            if (label != "")
              buildCard("🔍 Prediction", Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(label, style: TextStyle(fontSize: 20)),
                  SizedBox(height: 10),

                  LinearProgressIndicator(
                    value: confidence / 100,
                    minHeight: 10,
                    backgroundColor: Colors.grey[800],
                    color: Colors.greenAccent,
                  ),
                  SizedBox(height: 5),
                  Text("${confidence.toStringAsFixed(2)}% confidence"),
                ],
              )),

            if (description != "")
              buildCard("🧠 Explanation", Text(description)),

            if (heatmapBase64 != "")
              buildCard("🔥 Grad-CAM", Image.memory(
                base64Decode(heatmapBase64),
                height: 200,
                fit: BoxFit.cover,
              )),

            if (action != "")
              buildCard("🤖 Recommended Action", Text(action)),

          ],
        ),
      ),
    );
  }
}