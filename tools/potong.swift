// Memotong orang dari latar tanpa mengubah wajah atau warnanya.
// Pakai: swift potong.swift <foto> <hasil.png>
import Vision
import CoreImage
import Foundation
let a = CommandLine.arguments
let img = CIImage(contentsOf: URL(fileURLWithPath: a[1]))!
let handler = VNImageRequestHandler(ciImage: img)
let req = VNGenerateForegroundInstanceMaskRequest()
try handler.perform([req])
let res = req.results!.first!
let mask = CIImage(cvPixelBuffer: try res.generateScaledMaskForImage(forInstances: res.allInstances, from: handler))
let cut = img.applyingFilter("CIBlendWithMask", parameters: ["inputBackgroundImage": CIImage.empty(), "inputMaskImage": mask])
try CIContext().writePNGRepresentation(of: cut, to: URL(fileURLWithPath: a[2]), format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!)
