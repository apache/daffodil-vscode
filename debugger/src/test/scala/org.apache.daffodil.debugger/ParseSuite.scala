/*
 * Licensed to the Apache Software Foundation (ASF) under one or more
 * contributor license agreements.  See the NOTICE file distributed with
 * this work for additional information regarding copyright ownership.
 * The ASF licenses this file to You under the Apache License, Version 2.0
 * (the "License"); you may not use this file except in compliance with
 * the License.  You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import cats.effect.unsafe.implicits.global
import com.google.gson.JsonObject
import com.google.gson.JsonParser
import java.io.{ByteArrayInputStream, ByteArrayOutputStream}
import java.nio.file.Paths
import munit.FunSuite
import org.apache.daffodil.debugger.dap.{Debugger, Parse, Support}
import org.apache.daffodil.runtime1.infoset.DIDocument
import org.apache.daffodil.runtime1.processors.parsers.{Parser, PState}
import scala.collection.mutable.ListBuffer

class ParseSuite extends FunSuite {
  val name = "Default Config"
  val request = "launch"
  val launchType = "dfdl"
  val schema = new JsonObject()
  var schemaPath = Paths.get("../../../debugger/src/test/data/emptySchema.dfdl.xsd").toAbsolutePath().toString()
  var data = Paths.get("../../../debugger/src/test/data/emptyData.xml").toAbsolutePath().toString()
  val debugServer = 4711
  val infosetFormat = "xml"
  var infosetOutputType = "none"
  var infosetOutputPath = "testPath/infoset.xml"
  var tdmlAction = ""
  val tdmlName = "Test TDML Name"
  val tdmlPath = "testPath/test.tdml"
  val stopOnEntry = true
  val useExistingServer = false
  val trace = true
  val openDataEditor = false
  val openInfosetView = false
  val openInfosetDiffView = false
  val daffodilDebugClasspath = ""

  var testJsonObject = new JsonObject()
  var testTDMLObject = new JsonObject()

  override def beforeEach(context: BeforeEach): Unit = {
    schemaPath = Paths.get("../../../debugger/src/test/data/emptySchema.dfdl.xsd").toAbsolutePath().toString()
    data = Paths.get("../../../debugger/src/test/data/emptyData.xml").toAbsolutePath().toString()
    infosetOutputType = "none"
    infosetOutputPath = "testPath/infoset.xml"
    tdmlAction = ""

    testJsonObject = new JsonObject()
    testTDMLObject = new JsonObject()
  }

  test("Parse Successful") {
    buildJson()
    assertEquals(Parse.Debugee.LaunchArgs.parse(testJsonObject).isRight, true)
  }

  test("Parse failed - No Schema") {
    buildJson()
    schema.remove("path")
    val parseResult = Parse.Debugee.LaunchArgs.parse(testJsonObject)
    assertEquals(parseResult.isLeft, true)
    assertEquals(
      parseResult.swap.toOption.map(_.head).getOrElse("no error"),
      "missing 'schema.path' field from launch request"
    )
  }

  test("Parse failed - No data") {
    buildJson()
    testJsonObject.remove("data")
    val parseResult = Parse.Debugee.LaunchArgs.parse(testJsonObject)
    assertEquals(parseResult.isLeft, true)
    assertEquals(
      parseResult.swap.toOption.map(_.head).getOrElse("no error"),
      "missing 'data' field from launch request"
    )
  }

  // This test succeeds because stopOnEntry defaults if it is empty
  test("Parse Succeeds with No stopOnEntry") {
    buildJson()
    testJsonObject.remove("stopOnEntry")
    val parseResult = Parse.Debugee.LaunchArgs.parse(testJsonObject)
    assertEquals(parseResult.isRight, true)
  }

  test("Parse succeeds without infosetFormat") {
    buildJson()
    testJsonObject.remove("infosetFormat")
    val parseResult = Parse.Debugee.LaunchArgs.parse(testJsonObject)
    assertEquals(parseResult.isRight, true)
  }

  test("Parse failed - invalid infosetOutput") {
    infosetOutputType = "file"
    infosetOutputPath = Seq("not", "a", "path", "kashfil-`dkad").mkString(java.io.File.separator)
    buildJson()
    val parseResult = Parse.Debugee.LaunchArgs.parse(testJsonObject)
    assertEquals(parseResult.isLeft, true)
    assertEquals(
      parseResult.swap.toOption.map(_.head).getOrElse("no error"),
      "can't write to infoset output file at " + infosetOutputPath
    )
    infosetOutputType = "none"
    infosetOutputPath = "testPath/infoset.xml"
  }

  test("Build TDML metadata includes runtime values") {
    val metadata = Parse.buildTDMLMetadata(new JsonObject())
    assert(metadata.contains("extensionVersion"))
    assert(metadata.contains("osType"))
    assert(metadata.contains("osVersion"))
  }

  test("Build TDML metadata uses launch metadata values") {
    val launchMetadata = new JsonObject()
    launchMetadata.addProperty("vscodeVersion", "1.90.0")
    launchMetadata.addProperty("daffodilVersion", "3.11.0")
    testJsonObject.add("metadata", launchMetadata)

    val metadata = Parse.buildTDMLMetadata(testJsonObject)
    assertEquals(metadata.get("vscodeVersion"), Some("1.90.0"))
    assertEquals(metadata.get("daffodilVersion"), Some("3.11.0"))
  }

  test("Parse failed - invalid tdmlConfig - no name") {
    tdmlAction = "generate"
    buildJson()
    testTDMLObject.remove("name")
    val parseResult = Parse.Debugee.parseTDMLName(testTDMLObject)
    assertEquals(parseResult.isLeft, true)
    assertEquals(
      parseResult.swap.toOption.map(_.head).getOrElse("no error"),
      "missing 'tdmlConfig.name' field from launch request"
    )
  }

  test("Parse failed - invalid tdmlConfig - no path") {
    tdmlAction = "generate"
    buildJson()
    testTDMLObject.remove("path")
    val parseResult = Parse.Debugee.parseTDMLPath(testTDMLObject)
    assertEquals(parseResult.isLeft, true)
    assertEquals(
      parseResult.swap.toOption.map(_.head).getOrElse("no error"),
      "missing 'tdmlConfig.path' field from launch request"
    )
  }

  test("Parse failed - invalid tdmlConfig - invalid action") {
    tdmlAction = "InvalidAction"
    buildJson()
    val parseResult = Parse.Debugee.parseTDML(testJsonObject, testTDMLObject)
    assertEquals(parseResult.isLeft, true)
    assertEquals(
      parseResult.swap.toOption.map(_.head).getOrElse("no error"),
      "invalid 'tdmlConfig.action': 'InvalidAction', must be 'generate', 'none', or 'execute'"
    )
  }

  test("Parse failed - Invalid Schema Path") {
    schemaPath = "badPath.dfdl.xsd"
    buildJson()
    val parseResult = Parse.Debugee.LaunchArgs.parse(testJsonObject)
    assertEquals(parseResult.isLeft, true)
    assertEquals(
      parseResult.swap.toOption.map(_.head).getOrElse("no error"),
      s"schema file at $schemaPath doesn't exist"
    )
  }

  test("Parse failed - infosetOutputType not file") {
    tdmlAction = "generate"
    buildJson()
    val parseResult = Parse.Debugee.LaunchArgs.parse(testJsonObject)
    assertEquals(parseResult.isLeft, true)
    assertEquals(
      parseResult.swap.toOption.map(_.head).getOrElse("no error"),
      "'type' field in 'infosetOutput' must be set to 'file'"
    )
  }

  test("Infoset walker runtime API is compatible") {
    assertEquals(Parse.InfosetEvent.isCompatibleRuntimeForInfosetSerialization(), true)
  }

  test("JSON snapshots omit unfinished values and preserve completed output") {
    val value = "abcdefghijklmnopqrstuvwxy"
    val schema = Paths.get("../../../src/tests/data/txttest.dfdl.xsd")
    val (snapshots, output) = jsonSnapshots(schema, value)

    assert(snapshots.exists(!_.has("name")), "expected a snapshot before the element has a value")
    assert(snapshots.exists(obj => obj.has("name") && obj.get("name").getAsString == value))
    assertEquals(output.get("name").getAsString, value)
  }

  private def jsonSnapshots(schema: java.nio.file.Path, value: String): (List[JsonObject], JsonObject) = {
    val snapshots = ListBuffer.empty[JsonObject]
    val debugger = new Debugger {
      override def init(state: PState, processor: Parser): Unit = ()
      override def fini(processor: Parser): Unit = ()
      override def startElement(state: PState, processor: Parser): Unit = snapshot(state)
      override def endElement(state: PState, processor: Parser): Unit = snapshot(state)

      private def snapshot(state: PState): Unit = {
        var node = state.infoset
        while (node.diParent != null) node = node.diParent
        node match {
          case doc: DIDocument if doc.numChildren == 0 => ()
          case _ =>
            val event = Parse.InfosetEvent("json", node)
            snapshots += JsonParser.parseString(event.content).getAsJsonObject
        }
      }
    }

    val factory = Support.getProcessorFactory(schema.toAbsolutePath(), None, None, Map.empty)
    assert(!factory.isError(), Support.parseDiagnosticList(factory.getDiagnostics).mkString("\n"))
    val (processor, _) = Support.dataProcessorWithDebugger(factory.onPath("/"), debugger, Map.empty).unsafeRunSync()
    val input = new ByteArrayInputStream(value.getBytes("UTF-8"))
    val output = new ByteArrayOutputStream()
    val result =
      processor.parse(Support.getInputSourceDataInputStream(input), Support.getInfosetOutputter("json", output))

    assert(!result.isError(), Support.parseDiagnosticList(result.getDiagnostics).mkString("\n"))
    (snapshots.toList, JsonParser.parseString(output.toString("UTF-8")).getAsJsonObject)
  }

  def buildJson(): Unit = {
    schema.addProperty("path", schemaPath)

    val infoset = new JsonObject()
    infoset.addProperty("type", infosetOutputType)
    infoset.addProperty("path", infosetOutputPath)

    testTDMLObject.addProperty("action", tdmlAction)
    testTDMLObject.addProperty("name", tdmlName)
    testTDMLObject.addProperty("path", tdmlPath)

    testJsonObject.addProperty("name", name)
    testJsonObject.addProperty("request", request)
    testJsonObject.addProperty("type", launchType)
    testJsonObject.add("schema", schema)
    testJsonObject.addProperty("data", data)
    testJsonObject.addProperty("debugServer", debugServer)
    testJsonObject.addProperty("infosetFormat", infosetFormat)

    testJsonObject.add("infosetOutput", infoset)

    if (!tdmlAction.isEmpty()) {
      testJsonObject.add("tdmlConfig", testTDMLObject)
    }

    testJsonObject.addProperty("stopOnEntry", stopOnEntry)
    testJsonObject.addProperty("useExistingServer", useExistingServer)
    testJsonObject.addProperty("trace", trace)
    testJsonObject.addProperty("openDataEditor", openDataEditor)
    testJsonObject.addProperty("openInfosetView", openInfosetView)
    testJsonObject.addProperty("openInfosetDiffView", openInfosetDiffView)
    testJsonObject.addProperty("daffodilDebugClasspath", daffodilDebugClasspath)
  }

}
