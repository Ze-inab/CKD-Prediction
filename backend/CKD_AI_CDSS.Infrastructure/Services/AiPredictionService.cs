using CKD_AI_CDSS.Application1.DTOs.AI;
using CKD_AI_CDSS.Application1.Interfaces;
using Microsoft.AspNetCore.Http;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;

namespace CKD_AI_CDSS.Infrastructure.Services;

public class AiPredictionService : IAiPredictionService
{
    private readonly HttpClient _httpClient;

    private const string BaseUrl =
        "https://dina-raslan-ckd-multivision.hf.space";

    public AiPredictionService(HttpClient httpClient)
    {
        _httpClient = httpClient;
    }

    public async Task<AiPredictionResult> PredictAsync(
        IFormFile retinalImage,
        PatientDataRequest request)
    {
        //-------------------------------------------------
        // STEP 1 Upload image
        //-------------------------------------------------

        string uploadedPath = await UploadImageAsync(retinalImage);

        //-------------------------------------------------
        // STEP 2 Build payload
        //-------------------------------------------------

        var body = new
        {
            retinal_image = new
            {
                path = uploadedPath,
                meta = new
                {
                    _type = "gradio.FileData"
                }
            },

            sc = request.Sc,
            bu = request.Bu,
            hemo = request.Hemo,
            bgr = request.Bgr,
            sod = request.Sod,
            pot = request.Pot,
            pcv = request.Pcv,
            wbcc = request.Wbcc,
            rbcc = request.Rbcc,
            bp = request.Bp,

            sg = request.Sg,
            al = request.Al,
            su = request.Su,

            rbc = request.Rbc,
            pc = request.Pc,
            pcc = request.Pcc,
            ba = request.Ba,

            age = request.Age,

            htn = request.Htn,
            dm = request.Dm,
            cad = request.Cad,

            appet = request.Appet,
            pe = request.Pe,
            ane = request.Ane
        };

        var json =
            JsonSerializer.Serialize(body);

        var response =
            await _httpClient.PostAsync(
                $"{BaseUrl}/gradio_api/call/v2/predict_ckd_risk",
                new StringContent(
                    json,
                    Encoding.UTF8,
                    "application/json"));

        response.EnsureSuccessStatusCode();

        //-------------------------------------------------
        // STEP 3 Read event id
        //-------------------------------------------------

        var responseText =
            await response.Content.ReadAsStringAsync();

        using var doc =
            JsonDocument.Parse(responseText);

        var eventId =
            doc.RootElement
               .GetProperty("event_id")
               .GetString();

        if (string.IsNullOrWhiteSpace(eventId))
            throw new Exception("No event id returned.");

        //-------------------------------------------------
        // STEP 4 Poll result
        //-------------------------------------------------

        string? resultText = null;

        for (int i = 0; i < 20; i++)
        {
            await Task.Delay(1000);

            var resultResponse =
                await _httpClient.GetAsync(
                    $"{BaseUrl}/gradio_api/call/predict_ckd_risk/{eventId}");

            if (!resultResponse.IsSuccessStatusCode)
                continue;

            resultText =
                await resultResponse.Content.ReadAsStringAsync();

            if (resultText.Contains("event: complete"))
                break;
        }

        if (string.IsNullOrWhiteSpace(resultText))
            throw new Exception("Prediction timeout.");
        //----------------------------
        //
        //








        //-------------------------------------------------
        // STEP 5 Parse response
        //-------------------------------------------------

        return ParsePrediction(resultText);
    }

    //---------------------------------------------------------
    // Upload Image
    //---------------------------------------------------------

    private async Task<string> UploadImageAsync(IFormFile image)
    {
        using var content =
            new MultipartFormDataContent();

        using var stream =
            image.OpenReadStream();

        var file =
            new StreamContent(stream);

        file.Headers.ContentType =
            new MediaTypeHeaderValue(image.ContentType);

        content.Add(
            file,
            "files",
            image.FileName);

        var response =
            await _httpClient.PostAsync(
                $"{BaseUrl}/gradio_api/upload",
                content);

        response.EnsureSuccessStatusCode();

        var json =
            await response.Content.ReadAsStringAsync();

        var files =
            JsonSerializer.Deserialize<string[]>(json);

        if (files == null || files.Length == 0)
            throw new Exception("Upload failed.");

        return files[0];
    }

    //---------------------------------------------------------
    // Parse AI Result
    //---------------------------------------------------------

    private AiPredictionResult ParsePrediction(string response)
    {
        var result = new AiPredictionResult
        {
            RawResponse = response
        };

        var index = response.LastIndexOf("data:");

        if (index == -1)
            throw new Exception("Invalid AI response.");

        var json = response[(index + 5)..].Trim();

        using var doc = JsonDocument.Parse(json);

        var arr = doc.RootElement;

        if (arr.GetArrayLength() < 4)
            throw new Exception("Invalid prediction response.");

        result.ImageUrl = arr[0]
            .GetProperty("url")
            .GetString() ?? "";

        var risk = arr[1].GetString() ?? "";

        result.RiskLevel = Enum.TryParse<CKD_AI_CDSS.Domain.Enums.RiskLevel>(
            risk,
            true,
            out var level)
            ? level
            : CKD_AI_CDSS.Domain.Enums.RiskLevel.Low;

        result.Stage = arr[2].GetString() ?? "";

        result.Recommendation = arr[3].GetString() ?? "";

        result.Probability = 0;

        return result;
    }
}